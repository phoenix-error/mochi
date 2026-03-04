import { toast } from "mochi-native";
import { useRef } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

type ToastButton = {
  label: string;
  onPress: () => void;
};

const TOAST_BUTTONS: ToastButton[] = [
  {
    label: "Default Toast",
    onPress: () => {
      toast("This is a default toast");
    },
  },
  {
    label: "Success Toast",
    onPress: () => {
      toast.success("Action completed successfully!");
    },
  },
  {
    label: "Error Toast",
    onPress: () => {
      toast.error("Something went wrong");
    },
  },
  {
    label: "Warning Toast",
    onPress: () => {
      toast.warning("Please check your input");
    },
  },
  {
    label: "Info Toast",
    onPress: () => {
      toast.info("Here is some useful information");
    },
  },
  {
    label: "Loading Toast",
    onPress: () => {
      toast.loading("Loading data...");
    },
  },
  {
    label: "Promise Toast",
    onPress: () => {
      const fakePromise = new Promise<string>((resolve) => {
        setTimeout(() => resolve("Data loaded"), 2000);
      });

      toast.promise(fakePromise, {
        loading: "Fetching data...",
        success: (data) => `Done: ${data}`,
        error: "Failed to fetch data",
      });
    },
  },
  {
    label: "Toast with Action",
    onPress: () => {
      toast("File deleted", {
        action: {
          label: "Undo",
          onClick: () => {
            toast.success("Undone!");
          },
        },
      });
    },
  },
  {
    label: "Toast with Description",
    onPress: () => {
      toast("Event created", {
        description: "Your event has been scheduled for tomorrow at 3pm",
      });
    },
  },
];

const HomeScreen = () => {
  const toastIdRef = useRef<string | number | undefined>(undefined);

  const handleWiggle = () => {
    if (toastIdRef.current === undefined) {
      toastIdRef.current = toast("Wiggle me!", { duration: 10_000 });
    }
    toast.wiggle(toastIdRef.current);
  };

  const handleDismissAll = () => {
    toast.dismiss();
    toastIdRef.current = undefined;
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Mochi Native Demo</Text>
        <Text style={styles.subtitle}>Tap a button to trigger a toast</Text>

        <View style={styles.buttonGroup}>
          {TOAST_BUTTONS.map((button) => (
            <Pressable
              key={button.label}
              onPress={button.onPress}
              style={({ pressed }) => [
                styles.button,
                pressed && styles.buttonPressed,
              ]}
            >
              <Text style={styles.buttonText}>{button.label}</Text>
            </Pressable>
          ))}

          <Pressable
            onPress={handleWiggle}
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.buttonText}>Wiggle Toast</Text>
          </Pressable>

          <Pressable
            onPress={handleDismissAll}
            style={({ pressed }) => [
              styles.button,
              styles.dismissButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={[styles.buttonText, styles.dismissButtonText]}>
              Dismiss All Toasts
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#fafafa",
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 48,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    marginBottom: 32,
  },
  buttonGroup: {
    width: "100%",
    maxWidth: 320,
    gap: 12,
  },
  button: {
    backgroundColor: "#1a1a1a",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonPressed: {
    opacity: 0.75,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  dismissButton: {
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#e5e5e5",
    marginTop: 8,
  },
  dismissButtonText: {
    color: "#666",
  },
});

export default HomeScreen;
