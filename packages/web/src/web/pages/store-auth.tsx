import { useState, type ReactNode } from "react";
import { Link } from "wouter";
import { useAdminSession } from "../queries/admin";
import { supabase, useSession } from "../lib/supabase";

export function GoogleSignIn({ admin = false }: { admin?: boolean }) {
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  return (
    <>
      <button
        className="bp-primary"
        disabled={!supabase || pending}
        onClick={async () => {
          if (!supabase) return;
          setPending(true);
          setNotice("");
          try {
            const { error } = await supabase.auth.signInWithOAuth({
              provider: "google",
              options: { redirectTo: `${window.location.origin}${admin ? "/admin" : "/sign-in"}` },
            });
            if (error)
              setNotice(
                "Google sign-in is unavailable. Check the Supabase provider and allowed redirect URLs.",
              );
          } catch {
            setNotice("Could not connect to Google sign-in.");
          } finally {
            setPending(false);
          }
        }}
      >
        {pending ? "Connecting…" : "Continue with Google"}
      </button>
      {notice && <output className="bp-notice">{notice}</output>}
    </>
  );
}

export function CustomerAuth() {
  const session = useSession();
  const [method, setMethod] = useState<"google" | "phone">("google");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  if (session === undefined) return <p>Checking your session…</p>;
  if (session)
    return (
      <>
        <p>Signed in. Payments are still disabled in staging.</p>
        <button className="bp-primary" onClick={() => void supabase?.auth.signOut()}>
          Sign out
        </button>
      </>
    );
  return (
    <>
      <div className="bp-switch">
        <button className={method === "google" ? "active" : ""} onClick={() => setMethod("google")}>
          Google
        </button>
        <button className={method === "phone" ? "active" : ""} onClick={() => setMethod("phone")}>
          Phone number
        </button>
      </div>
      {method === "google" ? (
        <GoogleSignIn />
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!supabase || busy) return;
            const normalized = phone.replace(/[\s()-]/g, "").replace(/^0/, "+27");
            if (!sentTo && !/^\+27[1-9]\d{8}$/.test(normalized)) {
              setNotice("Enter a valid South African number, including +27.");
              return;
            }
            setBusy(true);
            setNotice("");
            try {
              if (sentTo) {
                const { error } = await supabase.auth.verifyOtp({
                  phone: sentTo,
                  token: code.trim(),
                  type: "sms",
                });
                if (error) setNotice("Verification failed. Check the code or request a new one.");
              } else {
                const { error } = await supabase.auth.signInWithOtp({ phone: normalized });
                if (error)
                  setNotice(
                    "No code was sent. The SMS provider may not be enabled, or this number is temporarily rate-limited.",
                  );
                else {
                  setSentTo(normalized);
                  setNotice("If the number is reachable, your code should arrive shortly.");
                }
              }
            } catch {
              setNotice("Could not connect. Try again.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <label>
            South African phone number
            <input
              aria-label="South African phone number"
              type="tel"
              autoComplete="tel"
              placeholder="+27 82 123 4567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={!!sentTo || busy}
              required
            />
          </label>
          {sentTo && (
            <label>
              Verification code
              <input
                aria-label="Verification code"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
              />
            </label>
          )}
          <button className="bp-primary" disabled={!supabase || busy}>
            {busy ? "Please wait…" : sentTo ? "Verify code" : "Send verification code"}
          </button>
          {sentTo && (
            <button
              type="button"
              onClick={() => {
                setSentTo("");
                setCode("");
                setNotice("");
              }}
            >
              Use a different number
            </button>
          )}
          {notice && <output className="bp-notice">{notice}</output>}
        </form>
      )}
      <p className="bp-muted">
        Google and SMS must be enabled by the store owner before sign-in can work.
      </p>
    </>
  );
}

export function AdminGate({ children }: { children: ReactNode }) {
  const session = useSession();
  const role = useAdminSession(session?.user.id);
  if (session && role.isSuccess && !role.isError) return children;
  return (
    <main className="business-preview admin-interface">
      <header className="bp-header">
        <strong>RE ENTERTAINMENT / BUSINESS ADMIN</strong>
        <Link href="/">View customer store</Link>
      </header>
      <section className="bp-customer">
        <div className="bp-panel">
          <span className="bp-label">AUTHORIZED STORE STAFF</span>
          <h1>Admin sign-in</h1>
          {session === undefined || (session && role.isPending) ? (
            <p>Checking admin access…</p>
          ) : session ? (
            <>
              <p>{role.error?.message || "This account does not have access."}</p>
              <button className="bp-primary" onClick={() => void supabase?.auth.signOut()}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <p>Use the Google account assigned to the business by the store owner.</p>
              <GoogleSignIn admin />
            </>
          )}
        </div>
      </section>
    </main>
  );
}
