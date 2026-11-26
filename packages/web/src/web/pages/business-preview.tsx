import { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  ArrowLeft,
  Package,
  Settings,
  Star,
  LockKeyhole,
  LayoutDashboard,
  MessageSquare,
  ClipboardList,
} from "lucide-react";
import { useCatalogue } from "../queries/catalogue";
import { savePreview, usePreview } from "../lib/preview";
import "./business-preview.css";
import { useSaveProduct } from "../queries/admin";
import { CustomerAuth } from "./store-auth";
import { supabase } from "../lib/supabase";
const money = (n: number) =>
  new Intl.NumberFormat("en-ZA", { style: "currency", currency: "ZAR" }).format(n);
const tabs = ["Overview", "Products", "Orders", "Reviews & feedback", "Business settings"];
export function PreviewBar() {
  const [path] = useLocation();
  if (path === "/admin") return null;
  return (
    <div className="preview-bar">
      <span>STAGING · No live purchases</span>
      <div>
        <Link href="/">Shop</Link>
        <Link href="/sign-in">Sign in</Link>
        <Link href="/reviews">Reviews</Link>
      </div>
    </div>
  );
}
export default function BusinessPreview() {
  const [path] = useLocation();
  const state = usePreview();
  const { data: products = [], isLoading } = useCatalogue();
  const [tab, setTab] = useState("Overview");
  const [id, setId] = useState(1);
  const [notice, setNotice] = useState("");
  const productSave = useSaveProduct();
  const product = products.find((p) => p.id === id);
  const log = (message: string) => {
    setNotice(message);
  };
  const admin = path === "/admin";
  const saveProduct = (form: HTMLFormElement) => {
    const data = new FormData(form);
    const sizes = String(data.get("sizes"))
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!product || !sizes.length || new Set(sizes).size !== sizes.length)
      return log("Enter unique sizes separated by commas.");
    const price = Number(data.get("price"));
    const stocks = String(data.get("stocks")).split(",").map(Number);
    if (
      !Number.isFinite(price) ||
      price < 1 ||
      stocks.length !== sizes.length ||
      stocks.some((n) => !Number.isInteger(n) || n < 0)
    )
      return log("Use a positive price and one non-negative whole stock quantity for each size.");
    productSave.mutate(
      {
        id,
        name: String(data.get("name")),
        priceCents: Math.round(price * 100),
        variants: sizes.map((size, i) => ({ size, stock: stocks[i] })),
      },
      {
        onSuccess: () =>
          log(
            "Saved to Supabase. Other shoppers will see the update after refresh. Checkout is still disabled.",
          ),
        onError: (error) => log(error.message || "Could not save this product."),
      },
    );
  };
  return (
    <main className={`business-preview ${admin ? "admin-interface" : "customer-interface"}`}>
      <header className="bp-header">
        {admin ? (
          <>
            <strong>RE ENTERTAINMENT / BUSINESS ADMIN</strong>
            <Link href="/">
              View customer store <ArrowLeft size={17} />
            </Link>
          </>
        ) : (
          <>
            <Link href="/">
              <ArrowLeft size={17} /> RE ENTERTAINMENT
            </Link>
            <nav aria-label="Customer navigation">
              <Link href="/clothes">Shop</Link>
              <Link href="/sign-in">Sign in</Link>
              <Link href="/reviews">Reviews</Link>
              <Link href="/checkout">Bag & checkout</Link>
            </nav>
          </>
        )}
      </header>
      <div className="bp-warning">
        <LockKeyhole size={20} />
        <div>
          <strong>
            {admin
              ? "Staging admin — no live sales."
              : "Store preview — purchases are not available yet."}
          </strong>
          <p>
            {admin
              ? "Catalogue edits are shared through Supabase. Shipping settings and feedback remain local previews. No live orders or payments are enabled."
              : "Payments are disabled while the store is being set up. Reviews and feedback are local previews."}
          </p>
        </div>
      </div>
      {admin ? (
        <div className="bp-layout">
          <aside>
            <span className="bp-label">YOUR BUSINESS</span>
            {tabs.map((t, i) => {
              const Icon = [LayoutDashboard, Package, ClipboardList, MessageSquare, Settings][i];
              return (
                <button
                  key={t}
                  className={tab === t ? "active" : ""}
                  onClick={() => {
                    setTab(t);
                    setNotice("");
                  }}
                >
                  <Icon size={18} />
                  {t}
                </button>
              );
            })}
            <div className="bp-owner">
              keedcode@gmail.com
              <br />
              <small>Staging store admin</small>
              <br />
              <button onClick={() => void supabase?.auth.signOut()}>Sign out</button>
            </div>
          </aside>
          <section className="bp-content">
            <span className="bp-label">RE ENTERTAINMENT / ADMIN PREVIEW</span>
            <h1>{tab}</h1>
            <p className="bp-muted">Built for the details behind the brand.</p>
            {tab === "Overview" && (
              <>
                <div className="bp-metrics">
                  {[
                    ["Catalogue pieces", products.length],
                    ["Live orders", 0],
                    ["Local test submissions", state.feedback.length],
                    ["Launch status", "Blocked"],
                  ].map(([a, b]) => (
                    <div key={a}>
                      <span>{a}</span>
                      <strong>{b}</strong>
                    </div>
                  ))}
                </div>
                <div className="bp-panel">
                  <h2>Before your first real sale</h2>
                  {[
                    "Apply the Supabase migration and enable Google / phone sign-in",
                    "Connect Paystack test mode, then verify merchant onboarding",
                    "Confirm prices and actual per-size stock",
                    "Approve shipping, business details and policies",
                    "Verify email domain and complete launch tests",
                  ].map((s, i) => (
                    <p className="bp-check" key={s}>
                      <span>0{i + 1}</span>
                      {s}
                      <small>Pending</small>
                    </p>
                  ))}
                </div>
              </>
            )}
            {tab === "Products" && (
              <>
                {isLoading ? (
                  <p>Loading catalogue…</p>
                ) : (
                  <div className="bp-product-layout">
                    <div className="bp-product-list">
                      {products.map((p) => (
                        <button
                          className={id === p.id ? "active" : ""}
                          key={p.id}
                          onClick={() => {
                            setId(p.id);
                            setNotice("");
                          }}
                        >
                          <img src={p.images[0]} alt="" />
                          <span>
                            {p.name}
                            <small>
                              {p.color} · {money(p.price)}
                            </small>
                          </span>
                        </button>
                      ))}
                    </div>
                    {product && (
                      <div className="bp-panel">
                        <h2>{product.name}</h2>
                        <span className="bp-tag">Unconfirmed inventory · staging</span>
                        <div className="bp-gallery">
                          {product.images.map((src, i) => (
                            <img key={src + i} src={src} alt={`${product.name} view ${i + 1}`} />
                          ))}
                        </div>
                        <p className="bp-muted">
                          The sample gallery is bundled with the site. Shared photo uploads are not
                          enabled yet.
                        </p>
                        <form
                          key={`${id}-${product.images[0]}`}
                          onSubmit={(e) => {
                            e.preventDefault();
                            saveProduct(e.currentTarget);
                          }}
                        >
                          <label>
                            Product name
                            <input
                              aria-label="name"
                              name="name"
                              required
                              defaultValue={product.name}
                            />
                          </label>
                          <label>
                            Price in ZAR
                            <input
                              aria-label="price"
                              name="price"
                              type="number"
                              min="1"
                              step="0.01"
                              required
                              defaultValue={product.price}
                            />
                          </label>
                          <label>
                            Sizes, separated by commas
                            <input
                              aria-label="sizes"
                              name="sizes"
                              required
                              defaultValue={product.sizes.join(", ")}
                            />
                          </label>
                          <label>
                            Stock per size, in the same order
                            <input
                              aria-label="Stock per size"
                              name="stocks"
                              required
                              defaultValue={product.sizes
                                .map((s) => product.sizeStock[s] || 0)
                                .join(", ")}
                            />
                          </label>
                          <button
                            className="bp-primary"
                            type="submit"
                            disabled={productSave.isPending}
                          >
                            {productSave.isPending ? "Saving…" : "Save to Supabase"}
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
            {tab === "Orders" && (
              <div className="bp-panel bp-empty">
                <Package size={36} />
                <h2>No real orders yet</h2>
                <p>
                  Payment, fulfilment, tracking, refunds and exports require the connected backend.
                  No fabricated customer orders are shown.
                </p>
                <div className="bp-statuses">
                  Awaiting payment → Paid → Processing → Shipped → Delivered
                </div>
                <button disabled>Refund / export unavailable</button>
              </div>
            )}
            {tab === "Reviews & feedback" && (
              <div className="bp-panel">
                <h2>Local preview submissions</h2>
                <p>These are test entries, never verified purchases.</p>
                {state.feedback.length === 0 ? (
                  <p>
                    No submissions yet. <Link href="/reviews">Try the customer preview</Link>.
                  </p>
                ) : (
                  state.feedback.map((f) => (
                    <article className="bp-feedback" key={f.id}>
                      <span className="bp-tag">
                        {f.kind} · test entry · {f.visible ? "Visible" : "Hidden"}
                      </span>
                      <h3>
                        {f.product} {f.kind === "Review" && `— ${f.rating}/5`}
                      </h3>
                      <p>{f.text}</p>
                      <button
                        onClick={() =>
                          savePreview({
                            ...state,
                            feedback: state.feedback.map((x) =>
                              x.id === f.id ? { ...x, visible: !x.visible } : x,
                            ),
                          })
                        }
                      >
                        {f.visible ? "Hide" : "Show"} test entry
                      </button>
                    </article>
                  ))
                )}
              </div>
            )}
            {tab === "Business settings" && (
              <div className="bp-panel">
                <span className="bp-tag">Draft defaults · not approved for sale</span>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const d = new FormData(e.currentTarget);
                    savePreview({
                      ...state,
                      settings: {
                        paxi: Number(d.get("paxi")),
                        delivery: Number(d.get("delivery")),
                        coverage: String(d.get("coverage")),
                        email: String(d.get("email")),
                        returns: String(d.get("returns")),
                      },
                    });
                    log(
                      "Draft settings saved locally. Shipping and live purchases remain disabled.",
                    );
                  }}
                >
                  <h2>South Africa delivery</h2>
                  <div className="bp-two">
                    <label>
                      PAXI draft fee (R)
                      <input
                        aria-label="paxi"
                        type="number"
                        min="0"
                        name="paxi"
                        defaultValue={state.settings.paxi}
                        required
                      />
                    </label>
                    <label>
                      Owner delivery draft fee (R)
                      <input
                        aria-label="delivery"
                        type="number"
                        min="0"
                        name="delivery"
                        defaultValue={state.settings.delivery}
                        required
                      />
                    </label>
                  </div>
                  <label>
                    Owner delivery coverage
                    <input
                      aria-label="coverage"
                      name="coverage"
                      defaultValue={state.settings.coverage}
                      required
                    />
                  </label>
                  <label>
                    Business contact email
                    <input
                      aria-label="email"
                      type="email"
                      name="email"
                      defaultValue={state.settings.email}
                      required
                    />
                  </label>
                  <label>
                    Draft returns text
                    <textarea
                      aria-label="returns"
                      name="returns"
                      defaultValue={state.settings.returns}
                      rows={5}
                    />
                  </label>
                  <p>
                    Legal business name, VAT status, phone and return address still need owner
                    confirmation. <Link href="/policies">View draft policies</Link>.
                  </p>
                  <button className="bp-primary">Save draft settings</button>
                </form>
                <h2 className="bp-spaced">Administrator access</h2>
                <p>
                  Owner and builder currently share keedcode@gmail.com. Separate roles and roles are
                  granted by adding a verified Supabase user ID to the admin table.
                </p>
              </div>
            )}
            {notice && <output className="bp-notice">{notice}</output>}
          </section>
        </div>
      ) : (
        <section className="bp-customer">
          <span className="bp-label">RE ENTERTAINMENT / CUSTOMER PREVIEW</span>
          {path === "/sign-in" && (
            <div className="bp-panel">
              <LockKeyhole size={30} />
              <h1>Your place in the culture.</h1>
              <p>Browse without an account. Sign-in will be required for real purchases.</p>
              <CustomerAuth />
              <Link href="/checkout">Preview checkout →</Link>
            </div>
          )}
          {path === "/checkout" && <Checkout products={products} settings={state.settings} />}
          {path === "/reviews" && (
            <div className="bp-panel">
              <Star size={30} />
              <h1>Share your perspective.</h1>
              <p>
                Live product reviews will require a verified fulfilled purchase. This form creates
                local test entries only; no sign-in or purchase is verified.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const d = new FormData(e.currentTarget);
                  savePreview({
                    ...state,
                    feedback: [
                      {
                        id: Date.now(),
                        product: String(d.get("product")),
                        text: String(d.get("text")),
                        rating: Number(d.get("rating")),
                        visible: true,
                        kind: String(d.get("kind")),
                      },
                      ...state.feedback,
                    ],
                  });
                  e.currentTarget.reset();
                  log("Test submission saved in this browser only.");
                }}
              >
                <label>
                  Submission type
                  <select name="kind">
                    <option>Review</option>
                    <option>Private feedback</option>
                  </select>
                </label>
                <label>
                  Product
                  <select name="product">
                    {products.map((p) => (
                      <option key={p.id}>
                        {p.name} / {p.color}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Rating
                  <select name="rating">
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Your feedback
                  <textarea
                    aria-label="text"
                    name="text"
                    required
                    minLength={5}
                    maxLength={2000}
                    rows={5}
                  />
                </label>
                <button className="bp-primary">Save test submission</button>
              </form>
              {notice && <output>{notice}</output>}
              {state.feedback
                .filter((f) => f.visible && f.kind === "Review")
                .map((f) => (
                  <article className="bp-feedback" key={f.id}>
                    <span className="bp-tag">Local test review · not verified</span>
                    <h3>
                      {f.product} · {f.rating}/5
                    </h3>
                    <p>{f.text}</p>
                  </article>
                ))}
            </div>
          )}
          {path === "/policies" && (
            <div className="bp-panel">
              <h1>Business policies</h1>
              <span className="bp-tag">DRAFT · Owner and legal approval required</span>
              <h2>Shipping within South Africa</h2>
              <p>
                PAXI pickup-point service and owner delivery are planned. Fees, coverage, dispatch
                times and collection conditions must be confirmed before checkout opens. Draft fees
                are not a delivery offer.
              </p>
              <h2>Returns and refunds</h2>
              <p>{state.settings.returns}</p>
              <h2>Privacy</h2>
              <p>
                This preview stores cart contents and test feedback in your browser. It does not
                send test feedback or draft delivery details to Supabase. Avoid entering sensitive
                information. Live phone verification, Google sign-in and payment processing will
                require a completed privacy notice.
              </p>
              <h2>Terms and contact</h2>
              <p>
                Live ordering is disabled. Legal identity, VAT treatment and return address remain
                unconfirmed. Contact: {state.settings.email}.
              </p>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
function Checkout({
  products,
  settings,
}: {
  products: { id: number; name: string; price: number; images: string[] }[];
  settings: { paxi: number; delivery: number };
}) {
  const [shipping, setShipping] = useState("PAXI");
  let cart: { id: number; size: string; quantity: number }[] = [];
  try {
    cart = JSON.parse(localStorage.getItem("re-cart") || "[]");
  } catch {
    /* empty preview cart */
  }
  const total = cart.reduce(
    (n, c) => n + (products.find((p) => p.id === c.id)?.price || 0) * c.quantity,
    0,
  );
  return (
    <>
      <h1>The final detail.</h1>
      <p>Preview the purchase flow. No real order is created and no payment can be taken.</p>
      <div className="bp-two">
        <div className="bp-panel">
          <h2>01 / Sign in</h2>
          <p>Google or verified phone sign-in is required for purchase.</p>
          <Link className="bp-primary" href="/sign-in">
            View sign-in preview
          </Link>
          <h2 className="bp-spaced">02 / Delivery details</h2>
          <label>
            Delivery method
            <select value={shipping} onChange={(e) => setShipping(e.target.value)}>
              <option>PAXI</option>
              <option>Owner delivery</option>
            </select>
          </label>
          {shipping === "PAXI" ? (
            <label>
              PAXI destination pickup point
              <input
                aria-label="Pickup point name / code (preview only)"
                placeholder="Pickup point name / code (preview only)"
              />
            </label>
          ) : (
            <label>
              Delivery address
              <textarea
                aria-label="Street, suburb, city, postcode"
                placeholder="Street, suburb, city, postcode"
              />
            </label>
          )}
          <label>
            Recipient phone
            <input aria-label="+27" type="tel" placeholder="+27" />
          </label>
          <p className="bp-tag">South Africa only · Shipping unconfirmed</p>
        </div>
        <div className="bp-panel">
          <h2>Your bag</h2>
          {cart.length ? (
            cart.map((c, i) => {
              const p = products.find((x) => x.id === c.id);
              return (
                <div className="bp-cart-line" key={i}>
                  <img src={p?.images[0]} alt="" />
                  <span>
                    {p?.name || "Unavailable product"}
                    <small>
                      {c.size} · Qty {c.quantity}
                    </small>
                  </span>
                  <strong>{money((p?.price || 0) * c.quantity)}</strong>
                </div>
              );
            })
          ) : (
            <p>
              Your bag is empty. <Link href="/clothes">Explore the collection</Link>.
            </p>
          )}
          <p className="bp-total">
            Sample subtotal <strong>{money(total)}</strong>
          </p>
          <p>
            Draft shipping estimate:{" "}
            {money(shipping === "PAXI" ? settings.paxi : settings.delivery)} — not approved.
          </p>
          <button className="bp-primary" disabled>
            Pay with Paystack — checkout disabled
          </button>
          <p className="bp-muted">
            Prices, stock, shipping, VAT and policies require confirmation. No tax-inclusive total
            or live availability is promised.
          </p>
          <Link href="/policies">Read draft policies</Link>
        </div>
      </div>
    </>
  );
}
