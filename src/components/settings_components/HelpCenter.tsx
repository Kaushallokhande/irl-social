import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";

const faqs = [
  {
    question: "How do I create an account?",
    answer:
      "To create an account, click on the 'Sign Up' button on the homepage, enter your details, and verify your email.",
  },
  {
    question: "How can I reset my password?",
    answer:
      "If you've forgotten your password, go to the login page and click on 'Forgot Password.' Follow the instructions to reset it via email.",
  },
  {
    question: "Can I change my username after signing up?",
    answer:
      "Yes, you can change your username by going to 'Settings' > 'Account' and editing your profile details.",
  },
  {
    question: "How do I report inappropriate content?",
    answer:
      "You can report a post by clicking on the three-dot menu next to it and selecting 'Report.' Our team will review the content.",
  },
  {
    question: "How do I delete my account?",
    answer:
      "To delete your account, go to 'Settings' > 'Account' > 'Delete Account.' Please note that this action is irreversible.",
  },
];

const HelpCenter = () => {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.header}>Help Center</Text>
      <Text style={styles.description}>
        Find answers to the most commonly asked questions about our platform.
      </Text>

      {faqs.map((faq, index) => (
        <View key={index} style={styles.faqBox}>
          <Text style={styles.question}>{faq.question}</Text>
          <Text style={styles.answer}>{faq.answer}</Text>
        </View>
      ))}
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
  faqBox: {
    backgroundColor: "#f9f9f9",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 1 },
    elevation: 3,
  },
  question: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 5,
    color: "#000"
  },
  answer: {
    fontSize: 16,
    color: "#444",
  },
});

export default HelpCenter;
