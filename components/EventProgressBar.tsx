"use client";

import { useEffect, useState } from "react";

type Props = {
  startDateTime: string;
  endDateTime: string;
  status: string;
};

export default function EventProgressBar({
  startDateTime,
  endDateTime,
  status,
}: Props) {
  const [progress, setProgress] = useState(0);
  const [timeLeft, setTimeLeft] = useState("");

  const start = new Date(startDateTime).getTime();
  const end = new Date(endDateTime).getTime();

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const calculateProgress = () => {
    const now = Date.now();

    if (now <= start) return 0;
    if (now >= end) return 100;

    return ((now - start) / (end - start)) * 100;
  };

  const calculateTimeLeft = () => {
    const diff = end - Date.now();

    if (diff <= 0) return "Completed";

    const h = Math.floor(diff / (1000 * 60 * 60));
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);

    return `Event ends in ${h}h ${m}m ${s}s`;
  };

  const getColor = () => {
    if (progress < 30)
      return "from-yellow-400 via-yellow-500 to-yellow-600 shadow-[0_0_10px_rgba(234,179,8,0.6)]";
    if (progress < 70)
      return "from-blue-400 via-blue-500 to-blue-600 shadow-[0_0_10px_rgba(59,130,246,0.6)]";
    return "from-green-400 via-green-500 to-green-600 shadow-[0_0_10px_rgba(34,197,94,0.6)]";
  };

  useEffect(() => {
    if (status !== "Live") return;

    const interval = setInterval(() => {
      setProgress(calculateProgress());
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(interval);
  }, [startDateTime, endDateTime, status]);

  if (status !== "Live") return null;

  const isNearComplete = progress >= 90;

  return (
    <div className="w-full space-y-1 group">
      {/* Header */}
      <div className="flex justify-between text-xs text-gray-500">
        <span>Event Progress</span>
        <span>{Math.floor(progress)}%</span>
      </div>

      {/* Progress Wrapper (Tooltip Trigger) */}
      <div className="relative">
        {/* Tooltip */}
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 hidden group-hover:block z-10">
          <div className="bg-black text-white text-[11px] px-3 py-2 rounded shadow-lg whitespace-nowrap">
            <div>Start: {formatDate(startDateTime)}</div>
            <div>End: {formatDate(endDateTime)}</div>
          </div>
        </div>

        {/* Bar */}
        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${getColor()} transition-all duration-700 ease-out relative ${
              isNearComplete ? "animate-pulse" : ""
            }`}
            style={{ width: `${progress}%` }}
          >
            {/* Stripes */}
            <div className="absolute inset-0 opacity-30 bg-[linear-gradient(45deg,rgba(255,255,255,0.2)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.2)_50%,rgba(255,255,255,0.2)_75%,transparent_75%,transparent)] bg-[length:20px_20px] animate-[moveStripe_1s_linear_infinite]" />
          </div>
        </div>
      </div>

      {/* Countdown */}
      <div className="text-[11px] text-gray-400 text-right">
        {timeLeft}
      </div>

      {/* Animations */}
      <style jsx>{`
        @keyframes moveStripe {
          from {
            background-position: 0 0;
          }
          to {
            background-position: 20px 0;
          }
        }
      `}</style>
    </div>
  );
}