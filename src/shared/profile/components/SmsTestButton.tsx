import { useEffect, useRef, useState } from "react";

import { Smartphone } from "lucide-react";

import { useTranslation } from "react-i18next";

import { Button } from "../../components";

import { useToast } from "../../toast/useToast";

import { getApiError } from "../../../services/apiError";

import { sendTestSms } from "../services/smsService";

export default function SmsTestButton() {
  const { t } = useTranslation();

  const { showToast } = useToast();

  const [sending, setSending] = useState(false);

  const [feedback, setFeedback] = useState("");

  const requestRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      requestRef.current?.abort();
      requestRef.current = null;
    };
  }, []);

  async function handleSend() {
    if (requestRef.current) {
      return;
    }

    const controller = new AbortController();

    requestRef.current = controller;

    setSending(true);

    setFeedback("");

    try {
      const result = await sendTestSms(controller.signal);

      if (controller.signal.aborted) {
        return;
      }

      const message = t(result.message);

      setFeedback(message);

      if (result.outcome === "queued") {
        showToast(message, "success");
      } else if (result.outcome === "skipped" || result.outcome === "unknown") {
        showToast(message, "warning");
      } else {
        showToast(message, "error");
      }

      if (!result.statusRecorded) {
        showToast(t("SMS delivery log could not be updated."), "warning");
      }
    } catch (error) {
      if (controller.signal.aborted) {
        return;
      }

      const message = t(getApiError(error, "Unable to request test SMS."));

      setFeedback(message);

      showToast(message, "error");
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;

        setSending(false);
      }
    }
  }

  return (
    <div className="sms-test-panel">
      <div className="sms-test-heading">
        <Smartphone size={22} />

        <div>
          <h3>{t("Test SMS delivery")}</h3>

          <p>
            {t(
              "Enable and save SMS notifications, then send a test message to your registered mobile number.",
            )}
          </p>
        </div>
      </div>

      <Button
        variant="secondary"
        icon={<Smartphone size={16} />}
        loading={sending}
        disabled={sending}
        onClick={() => void handleSend()}
      >
        {t("Send test SMS")}
      </Button>

      {feedback && (
        <p className="sms-test-feedback" role="status">
          {feedback}
        </p>
      )}
    </div>
  );
}
