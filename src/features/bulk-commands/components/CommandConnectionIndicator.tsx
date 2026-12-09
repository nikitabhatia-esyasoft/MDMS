import { CheckCircle2, Radio, RefreshCw, ShieldAlert, WifiOff } from "lucide-react";
import type { CommandConnectionStatus } from "../types/commandEvents";

export default function CommandConnectionIndicator({ status }: { status: CommandConnectionStatus }) {
  switch (status) {
    case "connected": return <span className="bc-connection bc-live"><Radio size={15} />Live updates</span>;
    case "connecting": return <span className="bc-connection bc-connecting"><RefreshCw size={15} className="bc-spin" />Connecting</span>;
    case "reconnecting": return <span className="bc-connection bc-connecting"><RefreshCw size={15} className="bc-spin" />Reconnecting</span>;
    case "polling": return <span className="bc-connection bc-polling"><WifiOff size={15} />Polling fallback</span>;
    case "denied": return <span className="bc-connection bc-denied"><ShieldAlert size={15} />Access revoked</span>;
    case "completed": return <span className="bc-connection bc-completed"><CheckCircle2 size={15} />Execution completed</span>;
  }
}
