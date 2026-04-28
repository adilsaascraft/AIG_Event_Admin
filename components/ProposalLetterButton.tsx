"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
} from "docx";
import { saveAs } from "file-saver";

// ================= HELPERS =================

// format date (ONLY DATE)
function formatDateOnly(dateStr: string) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

// event date range
function formatEventDates(start: string, end: string) {
  return `${formatDateOnly(start)} - ${formatDateOnly(end)}`;
}

// number → words (INR)
function numberToWords(num: number): string {
  if (!num) return "";

  const a = [
    "", "One", "Two", "Three", "Four", "Five", "Six",
    "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve",
    "Thirteen", "Fourteen", "Fifteen", "Sixteen",
    "Seventeen", "Eighteen", "Nineteen"
  ];

  const b = [
    "", "", "Twenty", "Thirty", "Forty",
    "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"
  ];

  const inWords = (n: number): string => {
    if (n < 20) return a[n];
    if (n < 100) return b[Math.floor(n / 10)] + (n % 10 ? " " + a[n % 10] : "");
    if (n < 1000)
      return (
        a[Math.floor(n / 100)] +
        " Hundred " +
        (n % 100 ? inWords(n % 100) : "")
      );
    if (n < 100000)
      return (
        inWords(Math.floor(n / 1000)) +
        " Thousand " +
        (n % 1000 ? inWords(n % 1000) : "")
      );
    if (n < 10000000)
      return (
        inWords(Math.floor(n / 100000)) +
        " Lakh " +
        (n % 100000 ? inWords(n % 100000) : "")
      );

    return (
      inWords(Math.floor(n / 10000000)) +
      " Crore " +
      (n % 10000000 ? inWords(n % 10000000) : "")
    );
  };

  return inWords(num) + " Only";
}

// ================= COMPONENT =================

export default function ProposalLetterButton({ row }: { row: any }) {
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    try {
      if (!row?.eventId || !row?.sponsorId) {
        throw new Error("Missing required data");
      }

      setLoading(true);

      const sponsorName = row.sponsorId.sponsorName;
      const eventName = row.eventId.eventName;
      const eventDates = formatEventDates(
        row.eventId.startDateTime,
        row.eventId.endDateTime
      );

      const amount = row.purposedAmount || 0;
      const amountWords = numberToWords(amount);

      const today = formatDateOnly(new Date().toISOString());

      // ================= DOC CONTENT =================

      const doc = new Document({
        sections: [
          {
            children: [
              new Paragraph(`Date: ${today}`),

              new Paragraph(""),
              new Paragraph("To,"),
              new Paragraph(`${sponsorName}`),

              new Paragraph(""),
              new Paragraph({
                children: [
                  new TextRun({
                    text: `Subject: Sponsorship request for ${eventName}, scheduled to be held on ${eventDates} at AIG Hospitals, Hyderabad, India.`,
                    bold: true,
                  }),
                ],
              }),

              new Paragraph(""),
              new Paragraph("Dear Sir/Madam,"),

              new Paragraph(""),
              new Paragraph("Greetings from AIG Hospitals!!"),

              new Paragraph(""),
              new Paragraph(
                `We are excited to announce our upcoming ${eventName}, scheduled to be held on ${eventDates} at AIG Hospitals, in association with AIG Academics Foundation.`
              ),

              new Paragraph(""),
              new Paragraph(
                `We welcome you to join this mega scientific extravaganza with brand exhibition support of INR ${amount} (${amountWords}, excluding taxes) which will help us to elevate the Academic offerings. On the other hand, we will ensure to display company’s medical products and your brand also gets ample visibility, enough deliverables to sustain your objectives.`
              ),

              new Paragraph(""),
              new Paragraph(
                "Kindly do the payment in favour of AIG Academics Foundation."
              ),

              new Paragraph(""),
              new Paragraph("Our bank details are as below:"),

              new Paragraph(""),
              new Paragraph("Account Holder Name : AIG Academics Foundation"),
              new Paragraph("Bank account number : 99909908417373"),
              new Paragraph("Name of the Bank : HDFC Bank"),
              new Paragraph("Branch : Rajbhavan Road, Somajiguda"),
              new Paragraph("IFSC Code : HDFC0000512"),
              new Paragraph("PAN : AAKTA0819R"),
              new Paragraph("GSTN : 36AAKTA0819R1Z8"),
              new Paragraph("GST will be in reverse charge mechanism."),

              new Paragraph(""),
              new Paragraph(
                "Let's work together and deliver a conference that sets a benchmark."
              ),

              new Paragraph(""),
              new Paragraph("Warm Regards"),
              new Paragraph(""),
              new Paragraph("U Satyanarayana"),
              new Paragraph("Director – Academics"),
              new Paragraph("AIG Hospitals"),
            ],
          },
        ],
      });

      const blob = await Packer.toBlob(doc);

      saveAs(blob, `${eventName}_Proposal.docx`);

      toast.success("Proposal generated successfully!");
    } catch (err: any) {
      toast.error(err.message || "Failed to generate proposal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button size="sm" onClick={handleGenerate} disabled={loading} className="bg-sky-800 hover:bg-sky-900">
      {loading ? "Generating..." : "Download"}
    </Button>
  );
}