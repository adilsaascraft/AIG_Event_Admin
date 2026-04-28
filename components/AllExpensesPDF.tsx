"use client";
import { numberToWords } from "@/utils/numberToWords";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";

const styles = StyleSheet.create({
  divider: {
  borderBottom: "1px solid #000",
  marginTop: 6,
  marginBottom: 4,
},
  page: {
    padding: 20,
    fontSize: 9,
  },

  header: {
    textAlign: "center",
    marginBottom: 10,
  },

  title: {
    fontSize: 14,
    fontWeight: "bold",
  },
  subTitle: {
    fontSize: 10,
    fontWeight: "semibold",
    marginTop: 6,
  },

  tableHeader: {
    flexDirection: "row",
    borderBottom: "1px solid #000",
    paddingBottom: 4,
    marginTop: 8,
  },

  row: {
    flexDirection: "row",
    paddingVertical: 3,
    borderBottom: "0.5px solid #ccc",
  },

  col1: { width: "18%" },
  col2: { width: "12%", textAlign: "center" },
  col3: { width: "10%", textAlign: "center" },
  col4: { width: "10%", textAlign: "center" },
  col5: { width: "12%", textAlign: "right" },
  col6: { width: "14%", textAlign: "right" },
  col7: { width: "14%", textAlign: "right" },

  bold: {
    fontWeight: "bold",
  },

  section: {
    marginTop: 10,
  },

  subtotal: {
    marginTop: 4,
    textAlign: "right",
  },

  total: {
    marginTop: 10,
    textAlign: "right",
  },

  footer: {
  marginTop: 12,
  borderTop: "1px solid #000",
  paddingTop: 8,
  flexDirection: "row",
  justifyContent: "space-between",
},

noteContainer: {
  width: "60%",
},

noteTitle: {
  fontSize: 9,
  fontWeight: "bold",
  marginBottom: 2,
},

noteText: {
  color: "#555",
  lineHeight: 1.4,
},

totalsBox: {
  width: "35%",
  border: "1px solid #ccc",
  borderRadius: 4,
  padding: 6,
},

totalsRow: {
  flexDirection: "row",
  justifyContent: "space-between",
  marginBottom: 2,
},

totalsDivider: {
  borderTop: "1px solid #ccc",
  marginVertical: 4,
},

grandTotal: {
  fontWeight: "bold",
  fontSize: 10,
},
});

export default function AllExpensesPDF({ data }: any) {
  const { event, categories, totals } = data;

  return (
    <Document>
      <Page size="A4" style={styles.page}>

        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.title}>Expenses Report</Text>
          <Text style={styles.subTitle}>{event.eventName}</Text>
          <Text>
            {event.startDate} → {event.endDate}
          </Text>
          <Text>
            {event.startTime} → {event.endTime}
          </Text>
        </View>

        {/* TABLE HEADER */}
        <View style={styles.tableHeader}>
          <Text style={styles.col1}>Expense Head</Text>
          <Text style={styles.col2}>Amt/Unit</Text>
          <Text style={styles.col3}>Unit</Text>
          <Text style={styles.col4}>GST%</Text>
          <Text style={styles.col5}>GST Amt</Text>
          <Text style={styles.col6}>Without GST</Text>
          <Text style={styles.col7}>Final Amt</Text>
        </View>

        {/* CATEGORY LOOP */}
        {categories.map((cat: any) => (
          <View key={cat._id} style={styles.section} wrap>

            {/* CATEGORY TITLE */}
            <Text style={[styles.bold, { marginTop: 6 }]}>
              {cat.expenseCategoryName}
            </Text>

            {/* ROWS */}
            {cat.expenses.map((exp: any) => (
              <View key={exp._id} style={styles.row}>
                <Text style={styles.col1}>{exp.name}</Text>
                <Text style={styles.col2}>{exp.baseAmount}</Text>
                <Text style={styles.col3}>{exp.unit}</Text>
                <Text style={styles.col4}>{exp.gstTax}%</Text>
                <Text style={styles.col5}>{exp.gstAmount}</Text>
                <Text style={styles.col6}>{exp.totalAmountWithoutGst}</Text>
                <Text style={styles.col7}>{exp.totalAmountWithGst}</Text>
              </View>
            ))}

            {/* SUBTOTAL */}
            <View style={styles.subtotal}>
              <Text>Amount: {cat.totalAmount}</Text>
              <Text>GST:  {cat.totalGstAmount}</Text>
              <Text style={styles.bold}>
                Sub Total:  {cat.totalAmountWithGst}
              </Text>
            </View>
            <View style={styles.divider} />
          </View>
        ))}

        {/* GRAND TOTAL */}
       <View style={styles.footer}>

  {/* LEFT NOTE */}
  <View style={styles.noteContainer}>
    <Text style={styles.noteTitle}>Note:</Text>
    <Text style={styles.noteText}>
      This statement summarizes all expenses incurred during the event {" "}
      <Text style={{ fontWeight: "bold" }}>
        {event?.eventName || "Event"}
      </Text>.
    </Text>
  </View>

  {/* RIGHT TOTAL BOX */}
  <View style={styles.totalsBox}>

  <View style={styles.totalsRow}>
    <Text>Total</Text>
    <Text>{totals.totalAmount}</Text>
  </View>

  <View style={styles.totalsRow}>
    <Text>GST</Text>
    <Text>{totals.totalGstAmount}</Text>
  </View>

  <View style={styles.totalsDivider} />

  <View style={styles.totalsRow}>
    <Text style={styles.grandTotal}>Grand Total</Text>
    <Text style={styles.grandTotal}>
      {totals.totalAmountWithGst}
    </Text>
  </View>

  {/* ✅ FIXED: amount in words INSIDE box */}
  <View style={{ marginTop: 4 }}>
    <Text style={{ fontSize: 8, color: "#555", lineHeight: 1.3 }}>
      {numberToWords(totals.totalAmountWithGst)}
    </Text>
  </View>

</View>

</View>

      </Page>
    </Document>
  );
}