import React from "react";
import { View, Text, ScrollView, StyleSheet, Linking } from "react-native";

const termsSections = [
  {
    title: "1. Acceptance of Terms",
    content:
      "By accessing and using [Your Platform Name], you acknowledge that you have read, understood, and agreed to these Terms & Conditions.",
  },
  {
    title: "2. User Responsibilities",
    content:
      "You are responsible for maintaining the confidentiality of your account credentials and ensuring that your activities comply with our guidelines.",
  },
  {
    title: "3. Content Ownership",
    content:
      "You retain ownership of any content you post. However, by sharing content on our platform, you grant us a non-exclusive, royalty-free license to use, modify, and display it within the platform.",
  },
  {
    title: "4. Prohibited Activities",
    content:
      "Users must not engage in any unlawful, abusive, or harmful activities, including hate speech, harassment, or unauthorized data collection.",
  },
  {
    title: "5. Account Termination",
    content:
      "We reserve the right to suspend or terminate accounts that violate our terms, without prior notice.",
  },
  {
    title: "6. Changes to Terms",
    content:
      "We may update these Terms & Conditions from time to time. Continued use of the platform after changes means you accept the new terms.",
  },
];

const TermsAndConditions = () => {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.header}>Terms & Conditions</Text>
      <Text style={styles.description}>
        Welcome to IRL Social! By using our platform, you agree to the following terms and conditions.
      </Text>

      {termsSections.map((section, index) => (
        <View key={index} style={styles.section}>
          <Text style={styles.title}>{section.title}</Text>
          <Text style={styles.content}>{section.content}</Text>
        </View>
      ))}

      <Text style={styles.footer}>
        If you have any questions, please contact us at{" "}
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
  },
});

export default TermsAndConditions;
