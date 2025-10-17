import React, { useEffect, useState, ReactNode } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
  Image,
  ImageBackground,
} from "react-native";
import { StatusBar } from "react-native";

const API_KEY = "41c61ca48178446d86a21352252008";
const CITY = "Port-au-Prince";

const conditionIcons: Record<string, any> = {
  Sunny: require("./assets/sun.png"),
  Clear: require("./assets/clear.png"),
  "Partly cloudy": require("./assets/partly-cloudy.png"),
  Cloudy: require("./assets/cloudy.png"),
  Overcast: require("./assets/overcast.png"),
  Rain: require("./assets/heavy-rain.png"),
  "Patchy rain possible": require("./assets/partchy.png"),
  Snow: require("./assets/snow.png"),
  Thunderstorm: require("./assets/thunderstorm.png"),
  Fog: require("./assets/fog.png"),
};

export default function App() {
  const [weather, setWeather] = useState<any>(null);

  useEffect(() => {
    fetch(
      `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${CITY}&days=1&aqi=no&alerts=yes`
    )
      .then((res) => res.json())
      .then((data) => setWeather(data))
      .catch((err) => console.error("Erreur:", err));
  }, []);

  if (!weather) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#fff" />
        <Text style={{ color: "#fff", marginTop: 10 }}>Chargement...</Text>
      </View>
    );
  }

  const current = weather.current;
  const location = weather.location;
  const forecastDay = weather.forecast.forecastday[0].day;
  const astro = weather.forecast.forecastday[0].astro;

  function timeToMinutes(t: string) {
    const [time, ampm] = t.split(" ");
    const [h, m] = time.split(":").map(Number);
    let hours = h % 12;
    if (ampm.toLowerCase() === "pm") hours += 12;
    return hours * 60 + m;
  }

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const sunriseMin = timeToMinutes(astro.sunrise);
  const sunsetMin = timeToMinutes(astro.sunset);

  let progress = 0;
  if (currentMinutes > sunriseMin && currentMinutes < sunsetMin) {
    progress = (currentMinutes - sunriseMin) / (sunsetMin - sunriseMin);
  } else if (currentMinutes >= sunsetMin) {
    progress = 1;
  }

  let alertMessage = "✅ No alerts for now";
  if (weather.alerts?.alert?.length > 0) {
    const firstAlert = weather.alerts.alert[0].headline;
    const moreCount = weather.alerts.alert.length - 1;
    alertMessage = `🚨 ${firstAlert}${
      moreCount > 0 ? ` ... +${moreCount} MORE` : ""
    }`;
  }

  return (
    <ScrollView style={styles.container}>
      {/* Section principale */}
      <View style={styles.headerCard}>
        <ImageBackground
          source={require("./assets/purple1.png")}
          style={styles.headerBg}
          imageStyle={{ borderTopLeftRadius: 12, borderTopRightRadius: 12 }}
        >
          {/* Bande noire du haut */}
          <View style={styles.topOverlay}>
            <Text style={styles.overlayCity}>
              {location.name}, {location.region}
            </Text>
            <Text style={styles.overlayTime}>As of {current.last_updated}</Text>
          </View>

          <View style={styles.tempRow}>
            <Text style={styles.temp}>{current.temp_c}°</Text>
            <Image
              source={
                conditionIcons[current.condition.text] ||
                require("./assets/sun.png")
              }
              style={styles.weatherIcon}
            />
          </View>

          <View style={styles.headerBottomRow}>
            <View>
              <Text style={styles.conditionText}>{current.condition.text}</Text>
              <Text style={styles.dayNight}>
                Day {forecastDay.maxtemp_c}° • Night {forecastDay.mintemp_c}°
              </Text>
            </View>
            <View style={styles.alertBoxRight}>
              <Text style={styles.alertText}>{alertMessage}</Text>
            </View>
          </View>
        </ImageBackground>
      </View>

      {/* Bloc météo détaillé */}
      <View style={styles.detailsCard}>
        <Text style={styles.sectionTitle}>
          Weather Today in {location.name}, {location.region}
        </Text>

        {/* Feels like + demi-cercle */}
        <View style={styles.feelSunRow}>
          <View style={styles.feelLikeLeft}>
            <Text style={styles.feelsLikeLabel}>Feels Like</Text>
            <Text style={styles.feelsLikeValue}>{current.feelslike_c}°</Text>
          </View>

          <View style={styles.sunRight}>
            <HalfCircleProgress progress={progress} size={140} strokeWidth={10} />

            {/* Nouvelle disposition : lever et coucher côte à côte */}
            <View style={styles.sunTimesRow}>
              <View style={styles.sunRow}>
                <Image
                  source={require("./assets/sunrise.png")}
                  style={styles.sunIcon}
                />
                <Text style={styles.sunTimes}>{astro.sunrise}</Text>
              </View>

              <View style={styles.sunRow}>
                <Image
                  source={require("./assets/sunset.png")}
                  style={styles.sunIcon}
                />
                <Text style={styles.sunTimes}>{astro.sunset}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Détails météo */}
        <View style={styles.infoRow}>
          <View style={styles.leftCol}>
            <Detail
              icon={require("./assets/High-low.png")}
              label="High / Low"
              value={`${forecastDay.maxtemp_c}° / ${forecastDay.mintemp_c}°`}
            />
            <Detail
              icon={require("./assets/humidity.png")}
              label="Humidity"
              value={`${current.humidity}%`}
            />
            <Detail
              icon={require("./assets/Pressure.png")}
              label="Pressure"
              value={`${current.pressure_in} in`}
            />
            <Detail
              icon={require("./assets/visible.png")}
              label="Visibility"
              value={`${current.vis_km} mi`}
            />
          </View>

          <View style={styles.rightCol}>
            <Detail
              icon={require("./assets/Wind.png")}
              label="Wind"
              value={`${current.wind_mph} mph`}
            />
            <Detail
              icon={require("./assets/dew-point.png")}
              label="Dew Point"
              value={`${current.dewpoint_c ?? "-"}°`}
            />
            <Detail
              icon={require("./assets/UV.png")}
              label="UV Index"
              value={`${current.uv}/11`}
            />
            <Detail
              icon={require("./assets/moon-phase-symbol.png")}
              label="Moon Phase"
              value={astro.moon_phase}
            />
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

function Detail({
  icon,
  label,
  value,
}: {
  icon: any;
  label: string;
  value: string | number | ReactNode;
}) {
  return (
    <View style={styles.detailItem}>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <Image source={icon} style={styles.detailIcon} />
        <Text style={styles.detailLabel}>{label}</Text>
      </View>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function HalfCircleProgress({
  progress,
  size,
  strokeWidth,
}: {
  progress: number;
  size: number;
  strokeWidth: number;
}) {
  const radius = size / 2;
  return (
    <View
      style={{
        width: size,
        height: size / 2,
        overflow: "hidden",
        alignItems: "center",
      }}
    >
      <View
        style={{
          width: size,
          height: size,
          borderRadius: radius,
          borderWidth: strokeWidth,
          borderColor: "#ccc",
        }}
      />
      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: size,
          height: size,
          borderRadius: radius,
          borderWidth: strokeWidth,
          borderColor: "orange",
          borderBottomColor: "transparent",
          borderLeftColor: "transparent",
          transform: [{ rotate: `${progress * 180}deg` }],
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#eceef1",
    marginTop: StatusBar.currentHeight || 10,
  },
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#333",
  },
  headerCard: {
    margin: 15,
    borderRadius: 5,
    overflow: "hidden",
    backgroundColor: "#6c4ab6",
    elevation: 5,
  },
  headerBg: {
    padding: 20,
    position: "relative",
  },
  topOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.6)",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
  },
  overlayCity: { color: "#fff", fontWeight: "600", fontSize: 14 },
  overlayTime: { color: "#ddd", fontSize: 13 },
  tempRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 10,
  },
  temp: { fontSize: 72, fontWeight: "bold", color: "#fff" },
  weatherIcon: { width: 60, height: 60, marginLeft: 10 },
  conditionText: { fontSize: 20, color: "#fff", marginBottom: 5 },
  dayNight: { color: "#fff", fontSize: 14 },
  headerBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  alertBoxRight: {
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: 20,
    paddingVertical: 6,
    borderRadius: 7,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: -35,
  },
  alertText: { color: "#fff", fontSize: 13, flexShrink: 1 },
  detailsCard: {
    backgroundColor: "#fff",
    margin: 15,
    borderRadius: 5,
    padding: 15,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#333",
  },
  feelSunRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  feelLikeLeft: {
    flex: 1,
    alignItems: "flex-start",
  },
  feelsLikeLabel: { fontSize: 14, color: "#555" },
  feelsLikeValue: { fontSize: 40, fontWeight: "bold", color: "#222" },
  sunRight: {
    flex: 1,
    alignItems: "center",
  },
  sunTimesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 8,
  },
  sunRow: { flexDirection: "row", alignItems: "center" },
  sunIcon: { width: 20, height: 20, marginRight: 6 },
  sunTimes: { fontSize: 14, color: "#333" },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  leftCol: { width: "48%", marginTop: 10 },
  rightCol: { width: "48%", marginTop: 10  },
  detailItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: "#ddd",
  },
  detailIcon: { width: 16, height: 16, marginRight: 6 },
  detailLabel: { fontSize: 14, color: "#333" },
  detailValue: { fontSize: 14, color: "#333" },
});
