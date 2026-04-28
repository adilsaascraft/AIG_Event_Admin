"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { downloadCSV } from "@/utils/exportCsv";

interface ExportCsvButtonProps {
  endpoint: string;
  fileName?: string;
  transform?: (data: any) => any[];
  getFileName?: (data: any) => string;
}

export const ExportCsvButton = ({
  endpoint,
  fileName = "export",
  transform,
  getFileName,
}: ExportCsvButtonProps) => {
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}${endpoint}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) {
        throw new Error("Failed to fetch export data");
      }

      const data = await res.json();

      let finalData = data;

      // 🔥 normalize API response
      if (transform) {
        finalData = transform(data);
      }

      const dynamicFileName = getFileName
  ? getFileName(data)
  : fileName;

downloadCSV(finalData, dynamicFileName || "export");
    } catch (error) {
      console.error("CSV Export Error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button onClick={handleExport} disabled={loading} className="bg-sky-800 hover:bg-sky-900 text-white">
      {loading ? "Exporting..." : "Export CSV"}
    </Button>
  );
};