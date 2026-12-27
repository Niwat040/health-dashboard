import { createContext, useCallback, useContext, useRef, useState } from "react";
import { Animated, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react-native";
import { useAppPreferences } from "./AppPreferencesContext";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const { colors } = useAppPreferences();
  const [toastData, setToastData] = useState(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-20)).current;
  const timerRef = useRef(null);

  const hideToast = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true
      }),
      Animated.timing(translateY, {
        toValue: -20,
        duration: 200,
        useNativeDriver: true
      })
    ]).start(() => setToastData(null));
  }, [opacity, translateY]);

  const showToast = useCallback(
    ({ title, description = "", type = "success", actionLabel, onAction, duration = 3500 }) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      setToastData({ title, description, type, actionLabel, onAction });

      opacity.setValue(0);
      translateY.setValue(-20);

      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true
        })
      ]).start();

      timerRef.current = setTimeout(hideToast, duration);
    },
    [hideToast, opacity, translateY]
  );

  const renderIcon = () => {
    if (toastData?.type === "error") {
      return <AlertCircle size={18} color={colors.danger} />;
    }
    if (toastData?.type === "info") {
      return <Info size={18} color={colors.yellow} />;
    }
    return <CheckCircle2 size={18} color={colors.mint} />;
  };

  return (
    <ToastContext.Provider value={{ showToast, hideToast }}>
      {children}

      {toastData && (
        <Animated.View
          style={[
            styles.wrapper,
            { opacity, transform: [{ translateY }] }
          ]}
          pointerEvents="box-none"
        >
          <View
            style={[
              styles.toast,
              {
                backgroundColor: colors.card,
                borderColor:
                  toastData.type === "error" ? colors.danger : colors.mint
              }
            ]}
          >
            <View style={styles.iconWrap}>{renderIcon()}</View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: colors.text }]}>
                {toastData.title}
              </Text>
              {toastData.description ? (
                <Text style={[styles.desc, { color: colors.muted }]}>
                  {toastData.description}
                </Text>
              ) : null}
            </View>

            {toastData.actionLabel ? (
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: colors.primaryBg }]}
                onPress={() => {
                  toastData.onAction?.();
                  hideToast();
                }}
              >
                <Text style={[styles.actionText, { color: colors.primaryText }]}>
                  {toastData.actionLabel}
                </Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity onPress={hideToast} style={styles.closeBtn}>
                <X size={15} color={colors.muted} />
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    top: 52,
    left: 16,
    right: 16,
    zIndex: 100
  },
  toast: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: "#000000",
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 10
  },
  iconWrap: { alignItems: "center", justifyContent: "center" },
  title: { fontSize: 13, fontFamily: "Sarabun_700Bold" },
  desc: { fontSize: 11, marginTop: 1 },
  actionBtn: {
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6
  },
  actionText: { fontSize: 11, fontFamily: "Sarabun_700Bold" },
  closeBtn: { padding: 4 }
});
