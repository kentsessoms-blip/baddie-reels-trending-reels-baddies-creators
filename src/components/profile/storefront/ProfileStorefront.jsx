import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import { ExternalLink, Loader2, Pencil, Plus, ShoppingBag, Trash2 } from "lucide-react";
import StorefrontEditor from "./StorefrontEditor";

function money(cents, currency = "USD") {
  const value = (Number(cents) || 0) / 100;
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(value);
  } catch (e) {
    return `$${value.toFixed(2)}`;
  }
}

// The creator's storefront on their public profile. Products are real records
// the owner adds; a visitor only ever sees what the creator published.
export default function ProfileStorefront({ profile, isOwner = false, onCount }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");

  const publish = (rows) => {
    setProducts(rows);
    onCount?.(rows.filter((row) => row.visible !== false).length);
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    base44.entities.ProfileProduct
      .filter({ profile_id: profile.id }, { sort: "order", limit: 60 })
      .then((page) => {
        if (active) publish(page.items || []);
      })
      .catch(() => {
        if (active) setError("The storefront couldn't load.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [profile.id]);

  const shown = products.filter((product) => product.visible !== false);

  async function remove(product) {
    if (!window.confirm(`Remove “${product.name}” from the storefront?`)) return;
    try {
      await base44.entities.ProfileProduct.delete(product.id);
      publish(products.filter((row) => row.id !== product.id));
    } catch (e) {
      setError("That product couldn't be removed.");
    }
  }

  if (loading) {
    return (
      <p className="flex items-center gap-2 text-sm text-white/50" role="status">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading the storefront…
      </p>
    );
  }

  if (!isOwner && !shown.length) return null;

  if (editing) {
    return (
      <StorefrontEditor
        profile={profile}
        product={editing.id ? editing : null}
        nextOrder={products.length}
        onSaved={(saved) => {
          publish(editing.id ? products.map((row) => (row.id === saved.id ? saved : row)) : [...products, saved]);
          setEditing(null);
        }}
        onCancel={() => setEditing(null)}
      />
    );
  }

  return (
    <div className="space-y-3">
      {error && <p role="alert" className="text-xs text-red-400">{error}</p>}

      {shown.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {shown.map((product) => (
            <article key={product.id} className="overflow-hidden rounded-xl border border-white/12 bg-white/[0.03]">
              <div className="relative aspect-square bg-white/5">
                {product.image_url ? (
                  <Image src={product.image_url} alt={product.name} className="h-full w-full object-cover" fittingType="fill" />
                ) : (
                  <span className="grid h-full w-full place-items-center text-2xl font-black text-white/25">
                    {(product.name || "?").slice(0, 1).toUpperCase()}
                  </span>
                )}
                {product.sold_out && (
                  <span className="absolute left-2 top-2 rounded-full bg-black/75 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                    Sold out
                  </span>
                )}
              </div>
              <div className="space-y-1 p-3">
                <p className="truncate text-sm font-semibold text-white">{product.name}</p>
                {product.description && <p className="line-clamp-2 text-[11px] leading-snug text-white/55">{product.description}</p>}
                <p className="text-sm font-bold text-fuchsia-300">{money(product.price_cents, product.currency)}</p>
                {product.buy_url && !product.sold_out && (
                  <a
                    href={product.buy_url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-1 rounded-lg bg-white px-2 py-1.5 text-[11px] font-bold text-black"
                  >
                    Buy <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {isOwner && (
                  <div className="flex gap-1 pt-1">
                    <Button type="button" variant="outline" size="sm" className="h-7 flex-1 bg-transparent text-[11px]" onClick={() => setEditing(product)}>
                      <Pencil className="h-3 w-3" /> Edit
                    </Button>
                    <Button type="button" variant="ghost" size="sm" className="h-7 px-2" aria-label={`Remove ${product.name}`} onClick={() => remove(product)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {!shown.length && (
        <div className="rtv-empty">
          <p className="rtv-empty-title"><ShoppingBag size={14} aria-hidden="true" /> Your storefront is empty</p>
          <p className="rtv-empty-body">Add the first product. Visitors see it on this tab with its price and checkout link.</p>
        </div>
      )}

      {isOwner && (
        <Button type="button" onClick={() => setEditing({})} className="w-full sm:w-auto">
          <Plus className="h-4 w-4" /> Add product
        </Button>
      )}
    </div>
  );
}