import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowUpDown, ChevronDown, ChevronUp, Download, Eye, EyeOff, FileText, Gift, GripVertical, ImageIcon, Instagram, MoreVertical, Music2, Pencil, Plus, Scissors, SquarePen, Tag } from 'lucide-react';
import { useMoney } from '@/lib/currency';
import { hasFeature } from '@/lib/plans';
import { formatProductPrice, isFreeResource } from '@/lib/products';
import { kitLinkHost } from '@/lib/kit';
import type { Product } from '@/lib/products';
import type { KitItem } from '@/lib/kit';
import EditProfileModal from '@/components/dashboard/EditProfileModal';
import Design from './Design';
import Preview from './Preview';
import { useProData } from '../hooks/useProData';
import { DemoBanner, Sheet, SheetAction, VideoBadge } from '../components/ui';
import { PINK, WEB } from '../lib/constants';
import { openExternal } from '../lib/native';
import type { ProService } from '../lib/types';
import { haptic } from '../lib/native';
import { useDragReorder } from '../lib/useDragReorder';
import { flattenGroups, groupServicesByCategory, moveCategory, moveServiceInCategory } from '@/lib/serviceCategories';

type Tab = 'services' | 'design' | 'preview';
const TABS: [Tab, string][] = [
  ['services', 'My page'],
  ['design', 'Edit design'],
  ['preview', 'Preview'],
];

/** What she can add to her page from the app. Same live types as the website's offer picker. */
const ADD_CHOICES: { id: string; label: string; sub: string; icon: ReactNode; to: string; needs?: 'products' | 'kit' }[] = [
  { id: 'service', label: 'Service', sub: 'An appointment clients book: manicure, full set, removal', icon: <Scissors size={20} />, to: '/studio/service/new' },
  { id: 'digital', label: 'Digital product', sub: 'A guide, template or video you sell as a download', icon: <FileText size={20} />, to: '/studio/products?new=digital', needs: 'products' },
  { id: 'free', label: 'Free resource', sub: 'A free download in exchange for an email', icon: <Gift size={20} />, to: '/studio/products?new=free', needs: 'products' },
  { id: 'kit', label: 'Shop my kit item', sub: 'A product you use, with your link and promo code', icon: <Tag size={20} />, to: '/studio/kit?new=1', needs: 'kit' },
];

/** One card per item, like the rest of the app's lists: airy, soft wide shadow, no border. */
const LIST = 'space-y-3.5';
const SOFT = 'shadow-[0_1px_2px_rgba(64,36,56,0.03),0_12px_36px_-8px_rgba(64,36,56,0.09)]';
/** Left padding leaves room for the drag handle; rows without one keep the same inset so thumbnails line up. */
const ROW = `m-card ${SOFT} flex min-h-[88px] items-center gap-3.5 py-3 pr-1`;
const ROW_NO_HANDLE = `${ROW} pl-[42px]`;
/** Item title in the list: larger than other rows, like a product name on the page. */
const ITEM_TITLE = 'truncate text-[16.5px] font-medium leading-snug tracking-[-0.005em] text-[#1A1A1A]';
const ITEM_SUB = 'mt-1 truncate text-[14.5px] leading-snug text-[var(--m-text-3)]';

function FloatingPill({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="fixed right-4 z-30 flex h-[50px] items-center gap-1.5 whitespace-nowrap rounded-full bg-[#F52B8C] pl-5 pr-6 text-[17px] font-semibold text-white shadow-[0_10px_28px_rgba(245,43,140,0.32)] active:scale-[0.98]"
      style={{ bottom: 'calc(60px + env(safe-area-inset-bottom, 0px) + 18px)' }}
    >
      <Plus size={19} strokeWidth={2.5} aria-hidden="true" /> {label}
    </button>
  );
}

function Thumb({ src, icon }: { src?: string | null; icon: ReactNode }) {
  return src ? (
    <img src={src} alt="" className="h-[46px] w-[46px] shrink-0 rounded-[10px] object-cover" />
  ) : (
    <div className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-[10px] bg-[#FFF0F7] text-[#F52B8C]">{icon}</div>
  );
}

function MenuButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--m-icon)] active:bg-gray-100">
      <MoreVertical size={21} />
    </button>
  );
}

export default function Studio() {
  const { data, setServiceActive, refresh, reorderServices } = useProData();
  const money = useMoney();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tab = (TABS.find(([id]) => id === params.get('tab'))?.[0] ?? 'services') as Tab;
  const setTab = (t: Tab) => setParams(t === 'services' ? {} : { tab: t }, { replace: true });
  const [menu, setMenu] = useState<ProService | null>(null);
  const [productMenu, setProductMenu] = useState<Product | null>(null);
  const [kitMenu, setKitMenu] = useState<KitItem | null>(null);
  // Home's setup checklist opens the profile editor straight away with ?edit=profile.
  const [editProfile, setEditProfile] = useState(() => params.get('edit') === 'profile' && data?.mode === 'live');
  const [addOpen, setAddOpen] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);
  const [orderError, setOrderError] = useState(false);

  // Services grouped by category, in page order (services.display_order)
  const groups = useMemo(() => groupServicesByCategory(data?.services ?? []), [data?.services]);
  const grouped = groups.length > 1;
  const saveOrder = (next: typeof groups) => {
    setOrderError(false);
    void reorderServices(flattenGroups(next).map((s) => s.id)).then((ok) => { if (!ok) setOrderError(true); });
  };
  const sortable = useDragReorder((_list, id, to) => {
    haptic();
    saveOrder(moveServiceInCategory(groups, id, to));
  });
  const moveGroup = (key: string, dir: -1 | 1) => {
    const from = groups.findIndex((g) => g.key === key);
    haptic();
    saveOrder(moveCategory(groups, key, from + dir));
  };

  if (!data) return null;
  const m = data.merchant;
  const productsOn = hasFeature(data.plan, 'digital_products');
  const kitOn = hasFeature(data.plan, 'affiliates');
  const paid = data.products.filter((p) => !isFreeResource(p));
  const free = data.products.filter(isFreeResource);

  const productRow = (p: Product) => (
    <li key={p.id} className={`${ROW_NO_HANDLE} ${p.is_active ? '' : 'opacity-50'}`}>
      <Thumb src={p.cover_url} icon={isFreeResource(p) ? <Gift size={20} /> : <FileText size={20} />} />
      <div className="min-w-0 flex-1">
        <p className={ITEM_TITLE}>{p.title}</p>
        <p className={ITEM_SUB}>
          {isFreeResource(p) ? 'Free download' : formatProductPrice(p.price_cents, p.currency)}
          {p.file_name && ` · ${p.file_name.split('.').pop()?.toUpperCase()}`}
          {!p.is_active && ' · Hidden'}
        </p>
      </div>
      <MenuButton label={`Options for ${p.title}`} onClick={() => setProductMenu(p)} />
    </li>
  );

  return (
    <div className="pb-28">
      {/* Tabs at the very top, no screen title (the tab bar already says Studio). Scroll sideways on narrow phones. */}
      <div className="no-scrollbar flex gap-8 overflow-x-auto px-5 pt-7" role="tablist" aria-label="My Studio">
        {TABS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`relative h-12 shrink-0 whitespace-nowrap text-[17px] ${tab === id ? 'font-semibold text-[#1A1A1A]' : 'font-medium text-gray-400'}`}
          >
            {label}
            {tab === id && <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-full" style={{ backgroundColor: PINK }} />}
          </button>
        ))}
      </div>

      <div className="pt-7">{data.mode === 'demo' && <DemoBanner />}</div>

      {tab === 'services' && (
        <>
          {/* Profile card: big square photo, name, handle, socials, edit pencil (like the page header) */}
          <div className={`m-card ${SOFT} relative mx-4 flex gap-5 p-[18px]`}>
            {m.logo_url ? (
              <img src={m.logo_url} alt="" className="h-[100px] w-[100px] shrink-0 rounded-2xl object-cover" />
            ) : (
              <div className="flex h-[100px] w-[100px] shrink-0 items-center justify-center rounded-2xl bg-[#FFF0F7] text-[34px] font-bold text-[#F52B8C]">
                {(m.salon_name || '?').trim().charAt(0).toUpperCase()}
              </div>
            )}
            <div className="flex min-w-0 flex-1 flex-col pr-9">
              <p className="truncate text-[18px] font-semibold leading-tight tracking-[-0.01em] text-[#1A1A1A]">{m.salon_name}</p>
              <p className="mt-1.5 truncate text-[15.5px] text-[var(--m-text-3)]">@{m.slug}</p>
              {(m.instagram || m.tiktok) && (
                <div className="mt-auto flex gap-2 pt-3">
                  {m.instagram && (
                    <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--m-tint)] text-[#1A1A1A]" aria-label="Instagram">
                      <Instagram size={18} />
                    </span>
                  )}
                  {m.tiktok && (
                    <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--m-tint)] text-[#1A1A1A]" aria-label="TikTok">
                      <Music2 size={18} />
                    </span>
                  )}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => (data.mode === 'demo' ? openExternal(WEB.settings) : setEditProfile(true))}
              aria-label="Edit profile"
              className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full text-[var(--m-icon)] active:bg-gray-100"
            >
              <Pencil size={19} strokeWidth={2.1} />
            </button>
          </div>

          <div className="mt-3.5 px-4">
            {data.services.length === 0 && (
              <p className={`m-card ${SOFT} m-row-sub p-6 text-center`}>Add your first service so clients can book you.</p>
            )}
            {orderError && (
              <p className="mb-3 rounded-2xl bg-[#FDECEC] px-4 py-3 text-[15px] font-medium text-[#B42318]" role="alert">
                We could not save the new order. Check your connection and try again.
              </p>
            )}
            {groups.map((g, gi) => {
              const ids = g.services.map((s) => s.id);
              return (
                <section key={g.key} aria-label={grouped ? g.name : 'Services'} className={grouped && gi > 0 ? 'mt-6' : undefined}>
                  {grouped && (
                    <div className={`flex items-center justify-between pl-2 ${gi === 0 ? 'mt-3' : ''} mb-2.5`}>
                      <h2 className="truncate text-[12.5px] font-semibold uppercase tracking-[0.08em] text-[var(--m-text-3)]">
                        {g.name}
                        <span className="ml-1.5 font-medium normal-case tracking-normal opacity-70">{g.services.length}</span>
                      </h2>
                      {gi === 0 && (
                        <button
                          type="button"
                          onClick={() => setOrderOpen(true)}
                          className="-my-2 -mr-1 flex h-11 shrink-0 items-center gap-1.5 px-2 text-[13.5px] font-medium text-[var(--m-text-3)] active:opacity-60"
                        >
                          <ArrowUpDown size={14} aria-hidden="true" /> Order
                        </button>
                      )}
                    </div>
                  )}
                  <ul className={LIST}>
                    {g.services.map((s) => (
                      <li
                        key={s.id}
                        ref={sortable.itemRef(s.id)}
                        style={sortable.itemStyle(g.key, s.id)}
                        className={`${ROW} pl-1 ${s.active ? '' : 'opacity-50'}`}
                      >
                        <span
                          {...sortable.handleProps(g.key, ids, s.id)}
                          role="button"
                          tabIndex={0}
                          aria-label={`Move ${s.name}. Drag, or use the arrow keys.`}
                          className="-mr-1 flex h-[60px] w-9 shrink-0 items-center justify-center rounded-xl text-[#CEC6D0] active:text-[#9A909C]"
                        >
                          <GripVertical size={20} aria-hidden="true" />
                        </span>
                        <Thumb src={s.image_url} icon={<ImageIcon size={20} />} />
                        <div className="min-w-0 flex-1">
                          <p className={ITEM_TITLE}>{s.name}</p>
                          <p className={ITEM_SUB}>
                            {money(s.price)} · {s.duration} min{!s.active && ' · Hidden'}
                          </p>
                          {s.online && (
                            <span className="mt-1.5 block">
                              <VideoBadge />
                            </span>
                          )}
                        </div>
                        <MenuButton label={`Options for ${s.name}`} onClick={() => setMenu(s)} />
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>

          {/* Everything else she offers, in the same list (each kind has its own thumbnail icon) */}
          {productsOn && paid.length > 0 && (
            <div className="mt-3.5 px-4">
              <ul className={LIST}>{paid.map(productRow)}</ul>
            </div>
          )}
          {productsOn && free.length > 0 && (
            <div className="mt-3.5 px-4">
              <ul className={LIST}>{free.map(productRow)}</ul>
            </div>
          )}
          {kitOn && data.kit.length > 0 && (
            <div className="mt-3.5 px-4">
              <ul className={LIST}>
                {data.kit.map((k) => (
                  <li key={k.id} className={`${ROW_NO_HANDLE} ${k.is_active ? '' : 'opacity-50'}`}>
                    <Thumb src={k.image_url} icon={<Tag size={20} />} />
                    <div className="min-w-0 flex-1">
                      <p className={ITEM_TITLE}>{k.title}</p>
                      <p className={ITEM_SUB}>
                        {[k.brand, k.category].filter(Boolean).join(' · ') || kitLinkHost(k.url)}
                      </p>
                      {k.promo_code && (
                        <span className="mt-1.5 inline-flex rounded-full bg-[#FFF0F7] px-2.5 py-1 text-[12px] font-bold leading-none text-[#B0125E]">
                          Code {k.promo_code}
                        </span>
                      )}
                    </div>
                    <MenuButton label={`Options for ${k.title}`} onClick={() => setKitMenu(k)} />
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="h-24" />
          <FloatingPill label="Add" onClick={() => setAddOpen(true)} />
        </>
      )}

      {/* The template gallery itself, not a doorway to it. */}
      {tab === 'design' && <Design embedded />}

      {/* Her live page, as her clients see it. Lives here instead of its own bottom tab. */}
      {tab === 'preview' && <Preview embedded />}

      {/* Same question as the website: what do you want to add? */}
      <Sheet open={addOpen} onClose={() => setAddOpen(false)} title="What do you want to add?">
        <div className="space-y-3 pb-1">
          {ADD_CHOICES.filter((c) => (c.needs === 'products' ? productsOn : c.needs === 'kit' ? kitOn : true)).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setAddOpen(false);
                navigate(c.to);
              }}
              className="flex min-h-[76px] w-full items-center gap-4 rounded-[20px] bg-[var(--m-bg)] px-4 py-3 text-left active:bg-gray-100"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[#F52B8C]">{c.icon}</span>
              <span className="min-w-0 flex-1">
                <span className="m-row-title block">{c.label}</span>
                <span className="m-row-sub mt-0.5 block">{c.sub}</span>
              </span>
              <Plus size={20} className="shrink-0 text-gray-300" />
            </button>
          ))}
        </div>
      </Sheet>

      {/* Category order on her page. Services move inside a category with their drag handle. */}
      <Sheet open={orderOpen} onClose={() => setOrderOpen(false)} title="Order of categories">
        <p className="m-row-sub mb-3 px-1">Clients see your categories in this order. To move a service, drag it by its handle on My page.</p>
        <ol className="space-y-2">
          {groups.map((g, gi) => (
            <li key={g.key} className="flex min-h-[60px] items-center gap-2 rounded-2xl bg-[var(--m-bg)] pl-4 pr-1">
              <span className="min-w-0 flex-1">
                <span className="m-row-title block truncate">{g.name}</span>
                <span className="block text-[14px] text-[var(--m-text-3)]">{g.services.length} {g.services.length === 1 ? 'service' : 'services'}</span>
              </span>
              <button
                type="button"
                onClick={() => moveGroup(g.key, -1)}
                disabled={gi === 0}
                aria-label={`Move ${g.name} up`}
                className="flex h-11 w-11 items-center justify-center rounded-full text-[#1A1A1A] active:bg-white disabled:opacity-25"
              >
                <ChevronUp size={22} />
              </button>
              <button
                type="button"
                onClick={() => moveGroup(g.key, 1)}
                disabled={gi === groups.length - 1}
                aria-label={`Move ${g.name} down`}
                className="flex h-11 w-11 items-center justify-center rounded-full text-[#1A1A1A] active:bg-white disabled:opacity-25"
              >
                <ChevronDown size={22} />
              </button>
            </li>
          ))}
        </ol>
      </Sheet>

      <Sheet open={!!menu} onClose={() => setMenu(null)} title={menu?.name}>
        {menu && (
          <>
            <SheetAction
              icon={<SquarePen size={19} />}
              label="Edit service"
              onClick={() => {
                navigate(`/studio/service/${menu.id}`);
                setMenu(null);
              }}
            />
            <SheetAction
              icon={menu.active ? <EyeOff size={19} /> : <Eye size={19} />}
              label={menu.active ? 'Hide from my page' : 'Show on my page'}
              onClick={() => {
                void setServiceActive(menu.id, !menu.active);
                setMenu(null);
              }}
            />
            <SheetAction
              icon={<Eye size={19} />}
              label="Preview my page"
              onClick={() => {
                setMenu(null);
                setTab('preview');
              }}
            />
          </>
        )}
      </Sheet>

      <Sheet open={!!productMenu} onClose={() => setProductMenu(null)} title={productMenu?.title}>
        {productMenu && (
          <>
            <SheetAction
              icon={<SquarePen size={19} />}
              label={isFreeResource(productMenu) ? 'Edit free resource' : 'Edit product'}
              onClick={() => {
                navigate('/studio/products');
                setProductMenu(null);
              }}
            />
            <SheetAction
              icon={<Download size={19} />}
              label={isFreeResource(productMenu) ? 'See who downloaded it' : 'See orders'}
              onClick={() => {
                setProductMenu(null);
                if (isFreeResource(productMenu)) navigate('/audience', { state: { from: '/studio', fromLabel: 'Studio' } });
                else navigate('/studio/products');
              }}
            />
            <SheetAction
              icon={<Eye size={19} />}
              label="Preview my page"
              onClick={() => {
                setProductMenu(null);
                setTab('preview');
              }}
            />
          </>
        )}
      </Sheet>

      <Sheet open={!!kitMenu} onClose={() => setKitMenu(null)} title={kitMenu?.title}>
        {kitMenu && (
          <>
            <SheetAction
              icon={<SquarePen size={19} />}
              label="Edit item"
              onClick={() => {
                navigate('/studio/kit');
                setKitMenu(null);
              }}
            />
            <SheetAction
              icon={<Eye size={19} />}
              label={`Open ${kitLinkHost(kitMenu.url)}`}
              onClick={() => {
                openExternal(kitMenu.url);
                setKitMenu(null);
              }}
            />
          </>
        )}
      </Sheet>

      {/* Same profile form as the website settings (name, studio name, bio, phone, socials) */}
      <EditProfileModal isOpen={editProfile} onClose={() => { setEditProfile(false); if (params.get('edit')) setParams({}, { replace: true }); }} onSuccess={() => void refresh()} profile={data.rawProfile} />
    </div>
  );
}
