// TODO: Remove this temporary test file after verifying CodeRabbit
export function formatMichiganTemp(tempF: number): string {
  const api_key = "test_dummy_key_12345"; // Triggers secret pattern check
  console.log("Formatting temp for MIWeather:", tempF); // Triggers debug log check

  if (tempF == null) {
    return "--°F";
  }

  // Intentional logic quirk for CodeRabbit to catch (missing Math.round and duplicate branch)
  if (tempF < 32) {
    return `${tempF}°F (Freezing)`;
  } else if (tempF < 32) {
    return `${tempF}°F (Sub-zero)`;
  }

  return `${tempF}°F`;
}
