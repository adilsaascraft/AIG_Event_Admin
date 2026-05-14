"use client";

import { renderHtmlToPdf } from "@/utils/htmlToPdf";
import { numberToWords } from "@/utils/numberToWords";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
} from "@react-pdf/renderer";

const CATEGORY_COLORS = [
  { header: "#fecaca", row: "#fef2f2" },
  { header: "#bfdbfe", row: "#eff6ff" },
  { header: "#bbf7d0", row: "#f0fdf4" },
  { header: "#fef08a", row: "#fefce8" },
  { header: "#e9d5ff", row: "#faf5ff" },
  { header: "#fbcfe8", row: "#fdf2f8" },
  { header: "#c7d2fe", row: "#eef2ff" },
  { header: "#fed7aa", row: "#fff7ed" },
  { header: "#99f6e4", row: "#f0fdfa" },
  { header: "#e5e7eb", row: "#f9fafb" },
];

const styles = StyleSheet.create({
  page: {
    padding: 20,
    fontSize: 9,
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  leftHeader: {
    width: "40%",
  },

  centerHeader: {
    width: "30%",
    textAlign: "center",
  },

  logo: {
    width: 60,
    height: 40,
    marginBottom: 4,
  },

  title: {
    fontSize: 10,
    fontWeight: "bold",
  },

  subTitle: {
    fontSize: 10,
    marginTop: 2,
  },

  tableHeader: {
    flexDirection: "row",
    borderTop: "1px solid #000",
    borderBottom: "1px solid #000",
    paddingVertical: 4,
    fontWeight: "bold",
  },

  row: {
    flexDirection: "row",
    paddingVertical: 4,
  },

  colDate: { width: "14%" },
  colName: { width: "20%" },
  col: { width: "10%", textAlign: "center" },
  colRight: { width: "12%", textAlign: "right" },

  categoryHeader: {
    flexDirection: "row",
    paddingVertical: 4,
    paddingHorizontal: 4,
    fontWeight: "bold",
  },

  subtotal: {
    textAlign: "right",
    marginTop: 4,
  },

  separator: {
    borderTop: "1px solid #000",
    marginTop: 6,
    marginBottom: 4,
  },

  grandTotal: {
    textAlign: "right",
    marginTop: 6,
    fontWeight: "bold",
  },

  terms: {
    marginTop: 10,
    padding: 6,
    backgroundColor: "#fff8c5",
  },

  footer: {
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  signature: {
    marginTop: 20,
    fontSize: 9,
  },
});

export default function AllExpensesPDF({
  data,
  showDescription = true,
}: any) {

const { event, totals, note } = data

const CATEGORY_ORDER = [
  'rooms',
  'travels',
  'food & hospitality',
  'entertainment & engagement',
  'miscellaneous',
]

const categories = [...(data?.categories || [])].sort((a: any, b: any) => {
  const aName = (a.expenseCategoryName || '').trim().toLowerCase()

  const bName = (b.expenseCategoryName || '').trim().toLowerCase()

  const aIndex = CATEGORY_ORDER.indexOf(aName)
  const bIndex = CATEGORY_ORDER.indexOf(bName)

  const aKnown = aIndex !== -1
  const bKnown = bIndex !== -1

  // ✅ predefined order
  if (aKnown && bKnown) {
    return aIndex - bIndex
  }

  // ✅ custom categories before Miscellaneous
  if (!aKnown && bName === 'miscellaneous') {
    return -1
  }

  if (aName === 'miscellaneous' && !bKnown) {
    return 1
  }

  // ✅ predefined before custom
  if (aKnown) return -1

  if (bKnown) return 1

  // ✅ alphabetical custom sorting
  return aName.localeCompare(bName)
});

  return (
    <Document>
      <Page size="A4" style={styles.page} wrap>

        {/* HEADER */}
        <View style={styles.headerRow}>
          <View style={styles.leftHeader}>
            <Image src="/academic_logo.jpg" style={styles.logo} />
            <Text>Event: {event?.eventName}</Text>
            <Text>Venue: {event?.venueName?.venueName}</Text>
            <Text>
              {new Date(event?.startDateTime).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}{" "}
              -{" "}
              {new Date(event?.endDateTime).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </Text>
          </View>

          <View style={styles.centerHeader}>
            <Text style={styles.title}></Text>
            <Text style={styles.subTitle}>
            </Text>
          </View>

          <View style={{ width: "30%" }} />
        </View>

        {/* TABLE HEADER */}
        <View style={styles.tableHeader}>
          <Text style={styles.colDate}>Date</Text>
          <Text style={styles.colName}>Expense Category</Text>
          <Text style={styles.col}>Amt</Text>
          <Text style={styles.col}>Unit</Text>
          <Text style={styles.col}>GST%</Text>
          <Text style={styles.col}>GST</Text>
          <Text style={styles.col}>Without GST</Text>
          <Text style={styles.colRight}>Final</Text>
        </View>

        {/* CATEGORY LOOP */}
        {/* CATEGORY LOOP */}
        {categories.map((cat: any, index: number) => {
          const colors = CATEGORY_COLORS[index % CATEGORY_COLORS.length];

          return (
            <View key={cat._id} wrap={false}>

              {/* CATEGORY HEADER */}
              <View
                style={[
                  styles.categoryHeader,
                  { backgroundColor: colors.header },
                ]}
              >
                <Text style={styles.colDate} />

                <Text style={styles.colName}>
                  {cat.expenseCategoryName}
                </Text>
              </View>

              {/* ROWS */}
              {cat.expenses.map((exp: any) => (
                <View
                  key={exp._id}
                  style={[
                    styles.row,
                    { backgroundColor: colors.row },
                  ]}
                >
                  <Text style={styles.colDate}>
                    {new Date(exp.date).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </Text>

                  <View style={styles.colName}>
                    <Text style={{ fontWeight: "normal" }}>
                      {exp.name}
                    </Text>

                    {showDescription && exp.description && (
                      <Text style={{ fontSize: 8, color: "#555" }}>
                        {exp.description}
                      </Text>
                    )}
                  </View>

                  <Text style={styles.col}>
                    {exp.baseAmount}
                  </Text>

                  <Text style={styles.col}>
                    {exp.unit}
                  </Text>

                  <Text style={styles.col}>
                    {exp.gstTax}%
                  </Text>

                  <Text style={styles.col}>
                    {exp.gstAmount}
                  </Text>

                  <Text style={styles.col}>
                    {exp.totalAmountWithoutGst}
                  </Text>

                  <Text style={styles.colRight}>
                    {exp.totalAmountWithGst}
                  </Text>
                </View>
              ))}

              {/* TOTAL ROW */}
              <View
                style={{
                  flexDirection: "row",
                  paddingVertical: 6,
                  paddingHorizontal: 4,
                  borderTop: "1px solid #d1d5db",
                  backgroundColor: "#fff",
                  alignItems: "center",
                }}
              >
                {/* EMPTY */}
                <Text style={styles.colDate}></Text>

                {/* TOTAL */}
                <Text
                  style={{
                    ...styles.colName,
                    fontWeight: "bold",
                  }}
                >
                  Total
                </Text>

                {/* BASE AMOUNT */}
                <Text
                  style={{
                    ...styles.col,
                    fontWeight: "bold",
                  }}
                >
                  {cat.expenses.reduce(
                    (sum: number, exp: any) =>
                      sum + Number(exp.baseAmount || 0),
                    0
                  )}
                </Text>

                {/* UNIT EMPTY */}
                <Text style={styles.col}></Text>

                {/* GST TAX EMPTY */}
                <Text style={styles.col}></Text>

                {/* GST */}
                <Text
                  style={{
                    ...styles.col,
                    fontWeight: "bold",
                  }}
                >
                  {cat.totalGstAmount}
                </Text>

                {/* WITHOUT GST EMPTY */}
                <Text style={styles.col}></Text>

                {/* FINAL */}
                <Text
                  style={{
                    ...styles.colRight,
                    fontWeight: "bold",
                  }}
                >
                  {cat.totalAmountWithGst}
                </Text>
              </View>

            </View>
          );
        })}

        {/* SEPARATOR */}
        <View style={styles.separator} />

        {/* GRAND TOTAL */}
        <View style={styles.grandTotal}>
          <Text>Total: {totals.totalAmount}</Text>
          <Text>GST: {totals.totalGstAmount}</Text>
          <Text>Grand Total: {totals.totalAmountWithGst}</Text>
          <Text>{numberToWords(totals.totalAmountWithGst)}</Text>
        </View>

        {/* TERMS */}
        {note?.termAndCondition && (
          <View style={styles.terms}>
            {renderHtmlToPdf(note.termAndCondition, {
              fontSize: 8,
              lineHeight: 1.4,
            })}
          </View>
        )}

        {/* FOOTER */}
        <View style={styles.footer}>

          {/* LEFT NOTE */}
          <View style={{ width: "60%" }}>
            <Text style={{ fontWeight: "bold", marginBottom: 2 }}>
              Note:
            </Text>
            {renderHtmlToPdf(note?.note)}
          </View>

          {/* RIGHT BANK */}
          <View style={{ width: "40%", textAlign: "right" }}>
            {renderHtmlToPdf(note?.bankDetail)}
          </View>

        </View>

        {/* SIGNATURE */}
        <View style={styles.signature}>
          <Text>Authorised Signatory - Satyanarayana U</Text>
          <Text>General Manager - Operations</Text>
        </View>

      </Page>
    </Document>
  );
}