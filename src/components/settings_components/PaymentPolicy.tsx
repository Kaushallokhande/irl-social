import React from "react";
import { View, Text, ScrollView, StyleSheet, Linking } from "react-native";

const policySections = [
  {
    title: "Payment Methods",
    content:
      "We accept various payment methods, including credit/debit cards, PayPal, and other online payment gateways. All transactions are processed securely.",
  },
  {
    title: "Subscription & Billing",
    content:
      "If you subscribe to a paid service, your payment method will be charged at the beginning of each billing cycle. Subscriptions will auto-renew unless canceled before the renewal date.",
  },
  {
    title: "Refund Policy",
    content: [
      "We offer refunds under specific conditions:",
      "• Full refunds for cancellations made within 7 days of purchase.",
      "• Partial refunds may be available for unused portions of a subscription.",
      "• No refunds for digital goods or services that have been fully utilized.",
    ],
  },
  {
    title: "Payment Disputes",
    content: [
      "If you believe there has been an error with your payment, please contact our support team.",
      "Chargebacks without prior communication may result in account suspension.",
    ],
    email: "billing@yourplatform.com",
  },
  {
    title: "Changes to Pricing",
    content:
      "We reserve the right to modify our pricing at any time. Any changes will be communicated in advance to active subscribers.",
  },
];

const PaymentPolicy = () => {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.header}>Payment & Refund Policy</Text>
      <Text style={styles.description}>
        This Payment & Refund Policy explains the terms related to payments, subscriptions, and refunds on IRL Social. By making a payment, you agree to the terms outlined below.
      </Text>

      {policySections.map((section, index) => (
        <View key={index} style={styles.section}>
          <Text style={styles.title}>{section.title}</Text>
          {Array.isArray(section.content) ? (
            section.content.map((line, i) => <Text key={i} style={styles.content}>• {line}</Text>)
          ) : (
            <Text style={styles.content}>{section.content}</Text>
          )}
          {section.email && (
            <Text style={styles.link} onPress={() => Linking.openURL(`mailto:${section.email}`)}>
              {section.email}
            </Text>
          )}
        </View>
      ))}

      <Text style={styles.footer}>
        If you have any questions, please contact our support team at{" "}
        <Text style={styles.link} onPress={() => Linking.openURL("mailto:hello@amorr.in")}>
            hello@amorr.in
        </Text>
        .
      </Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 20,
  },
  contentContainer: {
    paddingVertical: 20,
  },
  header: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
    color: "#000"
  },
  description: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 20,
  },
  section: {
    marginBottom: 15,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 5,
    color: "#000"
  },
  content: {
    fontSize: 16,
    color: "#444",
    marginBottom: 5,
  },
  footer: {
    fontSize: 16,
    color: "#666",
    marginTop: 20,
    textAlign: "center",
  },
  link: {
    color: "blue",
    textDecorationLine: "underline",
    textAlign: "center",
  },
});

export default PaymentPolicy;
