import { useState } from 'react';
import type { ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Download, Eye, EyeOff, FileText, Gift, ImageIcon, MoreVertical, Pencil, Plus, ShoppingBag, SquarePen, Tag } from 'lucide-react';
import { useMoney } from '@/lib/currency';
import { hasFeature } from '@/lib/plans';
import { formatProductPrice, isFreeResource } from '@/lib/products';
import { kitLinkHost } from '@/lib/kit';
import type { Product } from '@/lib/products';
import type { KitItem } from '@/lib/kit';
import EditProfileModal from '@/components/dashboard/EditProfileModal';
import Design from './Design';
import { useProData } from '../hooks/useProData';
import { Avatar, DemoBanner, ScreenTitle, Sheet, SheetAction, VideoBadge } from '../components/ui';
import { PlanGate } from '../components/PlanGate';
import { PINK, WEB, pageUrl } from '../lib/constants';
import { openExternal } from '../lib/native';
import type { ProService } from '../lib/types';

type Tab = 'services' | 'products' | 'kit' | 'design';
const TABS: [Tab, string][] = [
  ['services', 'Services'],
  ['products', 'Products'],
  ['kit', 'Shop my kit'],
  ['design', 'Edit design'],
];

function FloatingPill({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="fixed left-1/2 z-30 flex h-12 -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-[#1A1A1A] px-6 text-[15px] font-bold text-white shadow-[0_8px_24px_rgba(0,0,0,0.25)] active:scale-[0.98]"
      style={{ bottom: 'calc(60px + env(safe-area-inset-bottom, 0px) + 16px)' }}
    >
      {label} <Plus size={18} strokeWidth={2.5} />
    </button>
  );
}

/**
 * Empty tab: says what the feature is for, shows a few ideas (clearly ideas, not her data)
 * and puts the first action right there instead of leaving a blank screen.
 */
function StarterCard({ icon, title, text, ideasLabel, ideas, cta, onClick }: {
  icon: ReactNode;
  title: string;
  text: string;
  ideasLabel: string;
  ideas: { icon: ReactNode; title: string; sub: string }[];
  cta: string;
  onClick: () => void;
}) {
  return (
    <div className="mx-4">
      <div className="rounded-3xl bg-[#FFF0F7] px-5 pb-5 pt-6 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#F52B8C] shadow-[0_6px_18px_rgba(245,43,140,0.18)]">{icon}</span>
        <h2 className="mt-4 text-[20px] font-extrabold leading-tight tracking-tight">{title}</h2>
        <p className="mx-auto mt-2 max-w-[300px] text-[14px] leading-relaxed text-gray-600">{text}</p>
        <button type="button" onClick={onClick} className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full text-[15px] font-bold text-white active:opacity-85" style={{ backgroundColor: PINK }}>
          <Plus size={18} strokeWidth={2.5} /> {cta}
        </button>
      </div>
      <p className="mb-2 mt-6 text-[13px] font-bold uppercase tracking-wide text-gray-400">{ideasLabel}</p>
      <ul className="space-y-2">
        {ideas.map((i) => (
          <li key={i.title}>
            <button type="button" onClick={onClick} className="flex min-h-[64px] w-full items-center gap-3 rounded-2xl border border-dashed border-gray-200 px-3.5 text-left active:bg-gray-50">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-500">{i.icon}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-semibold">{i.title}</span>
                <span className="block truncate text-[13px] text-gray-500">{i.sub}</span>
              </span>
              <Plus size={18} className="shrink-0 text-gray-300" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Thumb({ src, icon }: { src?: string | null; icon: ReactNode }) {
  return src ? (
    <img src={src} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
  ) : (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F7] text-[#F52B8C]">{icon}</div>
  );
}

function MenuButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full active:bg-gray-100">
      <MoreVertical size={20} />
    </button>
  );
}

export default function Studio() {
  const { data, setServiceActive, refresh } = useProData();
  const money = useMoney();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tab = (TABS.find(([id]) => id === params.get('tab'))?.[0] ?? 'services') as Tab;
  const setTab = (t: Tab) => setParams(t === 'services' ? {} : { tab: t }, { replace: true });
  const [menu, setMenu] = useState<ProService | null>(null);
  const [productMenu, setProductMenu] = useState<Product | null>(null);
  const [kitMenu, setKitMenu] = useState<KitItem | null>(null);
  const [editProfile, setEditProfile] = useState(false);

  if (!data) return null;
  const m = data.merchant;
  const productsOn = hasFeature(data.plan, 'digital_products');
  const kitOn = hasFeature(data.plan, 'affiliates');
  const paid = data.products.filter((p) => !isFreeResource(p));
  const free = data.products.filter(isFreeResource);

  const productRow = (p: Product) => (
    <li key={p.id} className={`flex min-h-[76px] items-center gap-3 py-2.5 ${p.is_active ? '' : 'opacity-50'}`}>
      <Thumb src={p.cover_url} icon={isFreeResource(p) ? <Gift size={20} /> : <FileText size={20} />} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-semibold">{p.title}</p>
        <p className="text-[13px] text-gray-500">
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
      <ScreenTitle>My Studio</ScreenTitle>

      {/* Top tabs (scroll sideways on narrow phones) */}
      <div className="no-scrollbar flex gap-6 overflow-x-auto border-b border-gray-100 px-4" role="tablist">
        {TABS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`relative h-11 shrink-0 whitespace-nowrap text-[15px] font-semibold ${tab === id ? 'text-[#1A1A1A]' : 'text-gray-400'}`}
          >
            {label}
            {tab === id && <span className="absolute inset-x-0 -bottom-px h-[3px] rounded-full" style={{ backgroundColor: PINK }} />}
          </button>
        ))}
      </div>

      <div className="pt-4">{data.mode === 'demo' && <DemoBanner />}</div>

      {tab === 'services' && (
        <>
          {/* Profile card */}
          <div className="mx-4 flex items-center gap-3 rounded-2xl border border-gray-100 p-3.5 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
            <Avatar src={m.logo_url} name={m.salon_name} size={52} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[16px] font-bold">{m.salon_name}</p>
              <p className="truncate text-[13px] text-gray-500">{m.specialty || pageUrl(m.slug)}</p>
              {m.bio && <p className="mt-0.5 line-clamp-1 text-[12.5px] text-gray-400">{m.bio}</p>}
            </div>
            <button
              type="button"
              onClick={() => (data.mode === 'demo' ? openExternal(WEB.settings) : setEditProfile(true))}
              aria-label="Edit profile"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-100"
            >
              <Pencil size={17} />
            </button>
          </div>

          <div className="mt-5 px-4">
            <h2 className="mb-1 text-[13px] font-bold uppercase tracking-wide text-gray-400">Services ({data.services.length})</h2>
            {data.services.length === 0 && (
              <p className="mt-2 rounded-2xl bg-gray-50 p-5 text-center text-[14px] text-gray-500">Add your first service so clients can book you.</p>
            )}
            <ul className="divide-y divide-gray-100">
              {data.services.map((s) => (
                <li key={s.id} className={`flex min-h-[76px] items-center gap-3 py-2.5 ${s.active ? '' : 'opacity-50'}`}>
                  <Thumb src={s.image_url} icon={<ImageIcon size={20} />} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-semibold">{s.name}</p>
                    <p className="text-[13px] text-gray-500">
                      {money(s.price)} · {s.duration} min{!s.active && ' · Hidden'}
                    </p>
                    {s.online && (
                      <span className="mt-1 block">
                        <VideoBadge />
                      </span>
                    )}
                  </div>
                  <MenuButton label={`Options for ${s.name}`} onClick={() => setMenu(s)} />
                </li>
              ))}
            </ul>
          </div>
          <FloatingPill label="New service" onClick={() => navigate('/studio/service/new')} />
        </>
      )}

      {tab === 'products' &&
        (!productsOn ? (
          <PlanGate
            icon={<ShoppingBag size={22} />}
            feature="Products"
            what="Sell guides and templates, and give away free resources in exchange for an email, right from your page."
          />
        ) : data.products.length === 0 ? (
          <>
            <StarterCard
              icon={<ShoppingBag size={26} />}
              title="Sell what you already know"
              text="Clients ask you the same questions every week. Turn the answers into a download they get by email, paid or free."
              ideasLabel="Ideas to start with"
              ideas={[
                { icon: <FileText size={18} />, title: 'Aftercare guide', sub: 'How to make a set last' },
                { icon: <FileText size={18} />, title: 'Price list template', sub: 'For other nail techs' },
                { icon: <Gift size={18} />, title: 'Free nail shape chart', sub: 'In exchange for an email' },
              ]}
              cta="Create my first product"
              onClick={() => navigate('/studio/products')}
            />
          </>
        ) : (
          <>
            {paid.length > 0 && (
              <div className="px-4">
                <h2 className="mb-1 text-[13px] font-bold uppercase tracking-wide text-gray-400">Digital products ({paid.length})</h2>
                <ul className="divide-y divide-gray-100">{paid.map(productRow)}</ul>
              </div>
            )}
            {free.length > 0 && (
              <div className="mt-4 px-4">
                <h2 className="mb-1 text-[13px] font-bold uppercase tracking-wide text-gray-400">Free resources ({free.length})</h2>
                <ul className="divide-y divide-gray-100">{free.map(productRow)}</ul>
              </div>
            )}
            <FloatingPill label="New product" onClick={() => navigate('/studio/products')} />
          </>
        ))}

      {tab === 'kit' &&
        (!kitOn ? (
          <PlanGate
            icon={<Tag size={22} />}
            feature="Shop my kit"
            what="Show the products you use on your page, with your own affiliate links and promo codes."
          />
        ) : data.kit.length === 0 ? (
          <>
            <StarterCard
              icon={<Tag size={26} />}
              title="Share the products you swear by"
              text="Show your lamp, your gels and your tools on your page, with your own links and promo codes. Clients and other techs shop them from there."
              ideasLabel="Ideas to start with"
              ideas={[
                { icon: <Tag size={18} />, title: 'Your lamp', sub: 'With your affiliate link' },
                { icon: <Tag size={18} />, title: 'Your builder gel', sub: 'Add your promo code' },
                { icon: <Tag size={18} />, title: 'Cuticle oil', sub: 'What you send clients home with' },
              ]}
              cta="Add my first product"
              onClick={() => navigate('/studio/kit')}
            />
          </>
        ) : (
          <>
            <div className="px-4">
              <h2 className="mb-1 text-[13px] font-bold uppercase tracking-wide text-gray-400">Kit items ({data.kit.length})</h2>
              <ul className="divide-y divide-gray-100">
                {data.kit.map((k) => (
                  <li key={k.id} className={`flex min-h-[76px] items-center gap-3 py-2.5 ${k.is_active ? '' : 'opacity-50'}`}>
                    <Thumb src={k.image_url} icon={<Tag size={20} />} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-semibold">{k.title}</p>
                      <p className="truncate text-[13px] text-gray-500">
                        {[k.brand, k.category].filter(Boolean).join(' · ') || kitLinkHost(k.url)}
                      </p>
                      {k.promo_code && (
                        <span className="mt-1 inline-flex rounded-full bg-[#FFF0F7] px-2 py-[3px] text-[11px] font-bold leading-none text-[#B0125E]">
                          Code {k.promo_code}
                        </span>
                      )}
                    </div>
                    <MenuButton label={`Options for ${k.title}`} onClick={() => setKitMenu(k)} />
                  </li>
                ))}
              </ul>
            </div>
            <FloatingPill label="Add item" onClick={() => navigate('/studio/kit')} />
          </>
        ))}

      {/* The template gallery itself, not a doorway to it. */}
      {tab === 'design' && <Design embedded />}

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
                navigate('/preview');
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
                if (isFreeResource(productMenu)) navigate('/audience', { state: { from: '/studio?tab=products', fromLabel: 'Studio' } });
                else navigate('/studio/products');
              }}
            />
            <SheetAction
              icon={<Eye size={19} />}
              label="Preview my page"
              onClick={() => {
                setProductMenu(null);
                navigate('/preview');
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
      <EditProfileModal isOpen={editProfile} onClose={() => setEditProfile(false)} onSuccess={() => void refresh()} profile={data.rawProfile} />
    </div>
  );
}
