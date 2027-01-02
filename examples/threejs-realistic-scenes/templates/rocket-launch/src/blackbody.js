// Colour of a glowing body from its temperature: Planck's law weighted by how the eye sees each wavelength.

const lobe = (x, mean, below, above) => Math.exp(-0.5 * ((x - mean) / (x < mean ? below : above)) ** 2);

// CIE 1931 curves, fitted by Wyman, Sloan and Shirley (2013). Wavelength in nanometres.
function eye(nm) {
  return [
    1.056 * lobe(nm, 599.8, 37.9, 31.0) + 0.362 * lobe(nm, 442.0, 16.0, 26.7) - 0.065 * lobe(nm, 501.1, 20.4, 26.2),
    0.821 * lobe(nm, 568.8, 46.9, 40.5) + 0.286 * lobe(nm, 530.9, 16.3, 31.1),
    1.217 * lobe(nm, 437.0, 11.8, 36.0) + 0.681 * lobe(nm, 459.0, 26.0, 13.8),
  ];
}

const planck = (nm, kelvin) => (560 / nm) ** 5 / (Math.exp(1.4387769e7 / (nm * kelvin)) - 1);

// Linear sRGB with the real relative brightness, so hotter gas is far brighter as well as whiter.
export function blackbody(kelvin) {
  const xyz = [0, 0, 0];
  for (let nm = 380; nm <= 780; nm += 5) {
    const power = planck(nm, kelvin);
    eye(nm).forEach((weight, i) => { xyz[i] += weight * power; });
  }
  const [x, y, z] = xyz;
  return [
    3.2406 * x - 1.5372 * y - 0.4986 * z,
    -0.9689 * x + 1.8758 * y + 0.0415 * z,
    0.0557 * x - 0.204 * y + 1.057 * z,
  ].map((value) => Math.max(0, value));
}
