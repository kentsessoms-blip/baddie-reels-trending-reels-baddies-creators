import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";

// The link from the deletion email. It works without signing in because the
// token is the proof; the server matches it against a stored digest.
export default function AccountDeletionConfirm() {
  const [state, setState] = useState({ loading: true, status: "", scheduledFor: "", error: "" });

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get("token") || "";
    if (!token) {
      setState({ loading: false, status: "", scheduledFor: "", error: "This link is missing its confirmation token." });
      return;
    }
    base44.functions
      .invoke("confirmAccountDeletion", { token })
      .then((res) => {
        setState({
          loading: false,
          status: res.data?.status || "scheduled",
          scheduledFor: res.data?.scheduled_for || "",
          error: "",
        });
      })
      .catch((err) => {
        setState({
          loading: false,
          status: "",
          scheduledFor: "",
          error: err?.response?.data?.error || "The confirmation could not be completed.",
        });
      });
  }, []);

  const when = state.scheduledFor ? new Date(state.scheduledFor).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }) : "";

  return (
    <div className="grid min-h-screen place-items-center bg-[#0b0b10] px-4 text-white">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/[0.03] p-6">
        <h1 className="text-lg font-bold">Account deletion</h1>
        {state.loading ? <p className="mt-2 text-[13px] text-white/60">Confirming…</p> : null}
        {!state.loading && state.error ? <p className="mt-2 text-[13px] text-rose-300">{state.error}</p> : null}
        {!state.loading && !state.error ? (
          <>
            <p className="mt-2 text-[13px] leading-relaxed text-white/70">
              Confirmed. Your account is scheduled for deletion on <strong className="text-white">{when}</strong>. Everything keeps
              working until then and you can cancel any time from your Privacy Center.
            </p>
            <Link to="/privacy-center" className="mt-4 inline-flex min-h-10 items-center rounded-full bg-white px-4 text-[13px] font-bold text-[#0b0b10] hover:bg-white/90">
              Open Privacy Center
            </Link>
          </>
        ) : null}
      </div>
    </div>
  );
}