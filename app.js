/* ========================================================================
   ESP32 Autonomous Parking Robot — Interactive 3D CAD, BOM & Wiring Studio
   ======================================================================== */

// ---------------- 1. COMPONENT METADATA (Inspector & 3D Sync) -----------
const PARTS_INFO = {
  esp32: {
    title: 'ESP32 DevKit v1 (30-Pin)',
    desc: 'Dual-core 240 MHz microcontroller with integrated 2.4 GHz Wi-Fi & BLE. Hosts or joins the parking lot AP directly—no router or separate HC-05/ESP8266 needed.',
    location: 'Center Top Deck (Mini Breadboard)',
    cost: '₹320 ($4.00)',
    pins: 'GPIO 25,26,27,32,33,13 (Motors) · 18 (Servo) · 19,34 (Sonic)',
    why: 'Built-in Wi-Fi + 16 PWM channels at ₹320'
  },
  driver: {
    title: 'TB6612FNG / MX1508 Motor Driver (vs. L298N)',
    desc: 'Dual H-bridge driving Left & Right motor pairs (2 TT motors in parallel per channel). TB6612FNG/MX1508 uses MOSFETs with ~0.3V drop instead of L298N’s ~2.0V heat loss.',
    location: 'Rear-Center Top Deck',
    cost: '₹145 ($1.75) TB6612 / ₹75 ($0.90) MX1508',
    pins: 'ENA/PWMA(25), IN1(26), IN2(27), IN3(32), IN4(33), ENB/PWMB(13)',
    why: '~94% efficiency, no giant heatsink, higher torque'
  },
  servo: {
    title: 'SG90 9g Micro Servo (180° Pan Head)',
    desc: 'Swings the front ultrasonic sensor 90° sideways to verify a parking bay opening before turning. Pinned to LEDC Timer 0 in firmware so it never clashes with motor PWM.',
    location: 'Front Bumper Center Overhang',
    cost: '₹95 ($1.15)',
    pins: 'Signal → GPIO 18 (Timer 0) · 5V + 470µF Cap',
    why: '180° scanning for ₹95 instead of fixed sensors'
  },
  ultrasonic: {
    title: 'HC-SR04 / HC-SR04P Ultrasonic Sensor',
    desc: 'Measures distance to the corridor end wall and side bay openings (2–400 cm). Choose HC-SR04P for native 3.3V operation or add a 1kΩ + 2kΩ voltage divider on standard 5V HC-SR04.',
    location: 'Mounted on Front SG90 Servo Horn',
    cost: '₹70 ($0.85)',
    pins: 'TRIG → GPIO 19 · ECHO → GPIO 34 (1k/2k divider)',
    why: '98% cheaper than LiDAR for wall-mapped corridors'
  },
  motors: {
    title: '4× TT Gear Motors (1:48) + 65 mm Wheels',
    desc: 'High-torque yellow DC geared motors wired as 2 parallel motors per side for skid-steering. Outperforms fragile servo wheels and costs a fraction of metal encoder motors.',
    location: 'Bottom Chassis Corners (Left & Right Pairs)',
    cost: '₹280 ($3.40) for 4× Motors + Wheels',
    pins: 'Left Pair → OUT1/OUT2 · Right Pair → OUT3/OUT4',
    why: 'High traction skid-steering at ₹70 per wheel'
  },
  battery: {
    title: '2× 18650 Li-ion Cells (7.4V) + LM2596 Buck',
    desc: 'Delivers 2200–2600 mAh high discharge current for 4 motors. Adding an LM2596 5V buck converter feeds the ESP32 cleanly from the same pack, eliminating a separate USB power bank.',
    location: 'Rear Axle Bay (For Rear Traction)',
    cost: '₹340 ($4.10) Cells + Holder + Buck',
    pins: '7.4V → Driver VM · Buck 5V → ESP32 VIN + Servo',
    why: '20× runtime vs 9V PP3; drops extra power bank'
  },
  gyro: {
    title: 'MPU6050 6-Axis IMU (Recommended Upgrade)',
    desc: 'Solves the reference repo’s #1 limitation: timed 90° turns drifting as battery voltage drops. Integrating Z-axis gyro yaw locks turns to exactly 90° regardless of floor friction.',
    location: 'Flat on Center Deck Near Pivot Axis',
    cost: '₹110 ($1.35)',
    pins: 'I2C SDA → GPIO 21 · SCL → GPIO 22 · VCC → 3.3V',
    why: 'Closed-loop 90° turns for just ₹110'
  },
  gantry: {
    title: 'Lot Controller ESP32 + 4× Ceiling/Gate HC-SR04',
    desc: 'Hosts Wi-Fi AP (192.168.4.1), monitors entry gate + 3 overhead bay sensors (mounted 12 cm high using 2–8 cm car roof height-band + 1 cm hysteresis), and serves live dashboard.',
    location: 'Overhead Gantry (12 cm) + Left Entry Wall',
    cost: '₹620 ($7.50) Full Lot Kit',
    pins: 'Entry(13/22) · Slots(27/35, 26/23, 14/34) · LEDs(25,33,32)',
    why: 'Independent slot verification without a router'
  }
};

// ---------------- 2. BOM DATA & COST CALCULATOR -------------------------
const BOM_TIERS = {
  recommended: [
    { sub: 'Car Brain', part: 'ESP32 DevKit v1 (30-pin)', qty: 1, inr: 320, usd: 4.0, where: 'Center Breadboard', why: 'Built-in Wi-Fi AP/STA + 16 PWM; replaces Uno + ESP8266 + HC-05' },
    { sub: 'Motor Driver', part: 'TB6612FNG Dual MOSFET Driver', qty: 1, inr: 145, usd: 1.75, where: 'Rear-Center Deck', why: '~0.3V drop vs L298N ~2.0V drop; runs cool & fits breadboard' },
    { sub: 'Drivetrain', part: '4WD Acrylic Chassis + 4× TT Motors + Wheels', qty: 1, inr: 420, usd: 5.1, where: 'Bottom Layer', why: 'Complete 20×20 cm rigid frame & skid-steer grip' },
    { sub: 'Scanner', part: 'HC-SR04P (3.3V-safe) + SG90 Micro Servo', qty: 1, inr: 165, usd: 2.0, where: 'Front Bumper Center', why: 'Native 3.3V Echo removes resistor dividers; 180° scan for <$2' },
    { sub: 'Power', part: '2× 18650 Holder + Cells + LM2596 5V Buck + 470µF Cap', qty: 1, inr: 340, usd: 4.1, where: 'Rear Axle Bay', why: 'Single battery powers motors + clean 5V ESP32 (saves ₹400 power bank)' },
    { sub: 'Wiring', part: 'Mini Breadboard + Jumper Wires + Switch', qty: 1, inr: 90, usd: 1.1, where: 'Top Deck', why: 'Solderless modular assembly & easy pin probing' }
  ],
  budget: [
    { sub: 'Car Brain', part: 'ESP32 DevKit v1 (30-pin)', qty: 1, inr: 310, usd: 3.75, where: 'Center Deck', why: 'Cheapest Wi-Fi dual-core MCU available' },
    { sub: 'Motor Driver', part: 'MX1508 Dual H-Bridge Module', qty: 1, inr: 75, usd: 0.9, where: 'Rear-Center', why: 'Even cheaper & smaller than L298N; ~0.4V drop up to 1.5A/ch' },
    { sub: 'Drivetrain', part: 'Cardboard Deck + 4× TT Motors + Wheels', qty: 1, inr: 280, usd: 3.4, where: 'Bottom Layer', why: 'Matches repo cardboard chassis—saves ₹140 immediately' },
    { sub: 'Scanner', part: 'HC-SR04 + 1kΩ/2kΩ Divider + SG90 Servo', qty: 1, inr: 160, usd: 1.95, where: 'Front Center', why: 'Lowest-cost distance + pan assembly' },
    { sub: 'Power', part: '2× 18650 Cells + Holder + AMS1117/Diode Drop', qty: 1, inr: 290, usd: 3.5, where: 'Rear Bay', why: 'Reusable rechargeable Li-ion power' },
    { sub: 'Wiring', part: 'Jumper Wires + Mini Breadboard', qty: 1, inr: 65, usd: 0.8, where: 'Top Deck', why: 'Minimal prototyping cost' }
  ],
  repo: [
    { sub: 'Car Brain', part: 'ESP32 DevKit v1 (30-pin)', qty: 1, inr: 320, usd: 4.0, where: 'Center Deck', why: 'Direct match to saathvik-19/self-parkingcar BOM' },
    { sub: 'Motor Driver', part: 'L298N Dual H-Bridge Module', qty: 1, inr: 135, usd: 1.65, where: 'Rear-Center', why: 'Classic rugged driver (needs ~7.4V+ due to 2V internal drop)' },
    { sub: 'Drivetrain', part: 'Cardboard Chassis + 4× TT Motors + Wheels', qty: 1, inr: 280, usd: 3.4, where: 'Bottom Layer', why: 'Two TT motors wired in parallel per side' },
    { sub: 'Scanner', part: 'HC-SR04 + SG90 Servo + 1kΩ/2kΩ Resistors', qty: 1, inr: 165, usd: 2.0, where: 'Front Center', why: '5V Echo safely divided to 3.3V for ESP32 GPIO 34' },
    { sub: 'Power', part: '2× 18650 Cells + Separate USB Power Bank', qty: 1, inr: 680, usd: 8.2, where: 'Rear + Top', why: 'Isolates noisy motor spikes from ESP32 logic' },
    { sub: 'Wiring', part: 'Mini Breadboard + Jumpers + 470µF Cap', qty: 1, inr: 90, usd: 1.1, where: 'Top Deck', why: 'Cap stabilizes servo current spikes on 5V rail' }
  ]
};

const ADDONS = {
  lot: { part: 'Smart Lot Kit: ESP32 + 4× HC-SR04 + 4× Dividers + 3× LEDs', inr: 620, usd: 7.5, where: '12 cm Gantry + Gate Wall', why: 'Full V2I Wi-Fi parking lot controller & live web dashboard' },
  gyro: { part: 'MPU6050 6-Axis Gyroscope & Accelerometer', inr: 110, usd: 1.35, where: 'Center Deck (I2C)', why: 'Fixes timed 90° turn drift across battery discharge' },
  encoders: { part: '2× LM393 Optical Wheel Speed Encoders', inr: 140, usd: 1.7, where: 'Rear TT Motor Shafts', why: 'Adds exact millimeter travel odometry & straight-line PID' }
};

let currentTier = 'recommended';
let currentCurrency = 'INR';

function formatMoney(inr, usd) {
  return currentCurrency === 'INR' ? `₹${inr.toLocaleString('en-IN')}` : `$${usd.toFixed(2)}`;
}

function renderBOM() {
  const tbody = document.getElementById('bom-tbody');
  const rows = [...BOM_TIERS[currentTier]];
  const includeLot = document.getElementById('opt-lot').checked;
  const includeGyro = document.getElementById('opt-gyro').checked;
  const includeEnc = document.getElementById('opt-encoders').checked;

  if (includeGyro) rows.push({ sub: 'Upgrade: IMU', ...ADDONS.gyro, qty: 1 });
  if (includeEnc) rows.push({ sub: 'Upgrade: Odometry', ...ADDONS.encoders, qty: 2 });
  if (includeLot) rows.push({ sub: 'Lot Infrastructure', ...ADDONS.lot, qty: 1 });

  let totalInr = 0;
  let totalUsd = 0;

  tbody.innerHTML = rows.map(r => {
    totalInr += r.inr;
    totalUsd += r.usd;
    return `
      <tr>
        <td><strong>${r.sub}</strong></td>
        <td>${r.part}</td>
        <td>${r.qty}</td>
        <td><strong>${formatMoney(r.inr, r.usd)}</strong></td>
        <td style="color:var(--text-muted);font-size:0.83rem;">${r.where}</td>
        <td style="color:var(--text-muted);font-size:0.83rem;">${r.why}</td>
      </tr>
    `;
  }).join('');

  document.getElementById('bom-total').textContent = formatMoney(totalInr, totalUsd);
  document.getElementById('hero-cost').textContent = `~${formatMoney(totalInr, totalUsd)}`;
  document.getElementById('bom-subtitle').textContent = includeLot
    ? 'Includes Robot Car + Full Smart Parking Lot Controller'
    : 'Robot Car Only (Standalone / Existing Lot)';

  const rpiDiffInr = Math.max(0, 7800 - totalInr);
  const rpiDiffUsd = Math.max(0, 95 - totalUsd);
  document.getElementById('savings-note').textContent =
    `Saves ~${formatMoney(rpiDiffInr, rpiDiffUsd)} compared to Raspberry Pi + RPLIDAR builds, and eliminates extra HC-05/ESP8266 boards.`;
}

// ---------------- 3. WIRING TABLES ---------------------------------------
const WIRING_DATA = {
  car: [
    ['GPIO 25', 'L298N ENA (Left PWM)', 'LEDC Channel 6 (Timer 3) — remove jumper cap'],
    ['GPIO 26 / 27', 'L298N IN1 / IN2', 'Left 2× TT Motors direction control'],
    ['GPIO 32 / 33', 'L298N IN3 / IN4', 'Right 2× TT Motors direction control'],
    ['GPIO 13', 'L298N ENB (Right PWM)', 'LEDC Channel 7 (Timer 3) — remove jumper cap'],
    ['GPIO 18', 'SG90 Servo Signal', 'Pinned to LEDC Timer 0 (avoids PWM clash)'],
    ['GPIO 19', 'HC-SR04 TRIG', '3.3V trigger pulse works directly'],
    ['GPIO 34', 'HC-SR04 ECHO (Divided)', 'Input-only pin; MUST use 1kΩ + 2kΩ divider if 5V'],
    ['VIN / GND', '5V Power + Common GND', 'Add 470–1000 µF cap across 5V & GND near servo']
  ],
  lot: [
    ['GPIO 13 / 22', 'Entry Sensor TRIG / ECHO', 'Left wall at gate line; ECHO via 1kΩ/2kΩ divider'],
    ['GPIO 27 / 35', 'Slot 1 Overhead TRIG / ECHO', '12 cm gantry height (2–8 cm car roof band)'],
    ['GPIO 26 / 23', 'Slot 2 Overhead TRIG / ECHO', '12 cm gantry height (1 cm hysteresis)'],
    ['GPIO 14 / 34', 'Slot 3 Overhead TRIG / ECHO', 'Input-only GPIO 34/35 safe with 3.3V divider'],
    ['GPIO 25 / 33 / 32', 'Slot 1 / 2 / 3 Status LEDs', 'Through 220–330 Ω current-limiting resistors'],
    ['Wi-Fi AP', 'SSID: VIT-SmartParking', 'Pass: park1234 · Dashboard & API at 192.168.4.1']
  ],
  upgrade: [
    ['GPIO 21 (SDA)', 'MPU6050 SDA', 'I2C Data (3.3V logic — no divider needed)'],
    ['GPIO 22 (SCL)', 'MPU6050 SCL', 'I2C Clock (400 kHz fast-mode yaw integration)'],
    ['GPIO 25 / 13', 'TB6612FNG PWMA / PWMB', 'Drop-in replacement for ENA/ENB PWM'],
    ['GPIO 16 / 17', 'Optical Encoders L / R', 'Hardware interrupt pulse counting for exact cm'],
    ['3.3V Rail', 'HC-SR04P VCC', 'Runs natively at 3.3V — zero divider resistors!'],
    ['LM2596 OUT', 'ESP32 VIN + Servo 5V', 'Regulates 7.4V 18650 pack down to steady 5.0V']
  ]
};

function renderWiring(tab) {
  const tbody = document.getElementById('wiring-tbody');
  tbody.innerHTML = WIRING_DATA[tab].map(row => `
    <tr>
      <td><code>${row[0]}</code></td>
      <td><strong>${row[1]}</strong></td>
      <td style="color:var(--text-muted);font-size:0.84rem;">${row[2]}</td>
    </tr>
  `).join('');
}

// ---------------- 3B. INTERACTIVE ASSEMBLY MANUAL -----------------------
const ASSEMBLY_STEPS = [
  {
    num: 1,
    phase: 'car',
    badge: 'Car · Mechanical',
    title: 'Mount 4× TT Gear Motors & Wheels onto Bottom Chassis',
    desc: 'Build a rigid, balanced 20 × 20 cm drivetrain base first before placing any electronics.',
    bullets: [
      'Attach the 4 yellow TT gear motors to the underside corners using T-brackets and M3 bolts (or zip ties / hot glue on cardboard).',
      'Ensure all 4 motor shafts align squarely and point outward at 90° to the chassis centerline.',
      'Press the 4× 65 mm rubber wheels firmly onto the D-shafts leaving ~3 mm clearance from the chassis edge.',
      'Install 4× M3 brass standoffs at the corners if building a two-layer acrylic deck.'
    ],
    tip: 'Pair Left-Front + Left-Rear motors in parallel (and Right-Front + Right-Rear in parallel). Verify both motors on a side spin the same direction using a single 3.7V cell before locking wires.'
  },
  {
    num: 2,
    phase: 'car',
    badge: 'Car · Power Base',
    title: 'Mount 2× 18650 Battery Holder & Power Switch at Rear',
    desc: 'Place the heaviest part over the rear axle for better skid-steer traction and stability.',
    bullets: [
      'Secure the 2× 18650 holder at the rear bay using M3 screws or heavy-duty foam tape (cells NOT inserted yet).',
      'Wire a toggle SPST switch inline on the battery positive (+7.4V) lead.',
      'If using the LM2596 5V buck converter upgrade, mount it beside the battery holder and pre-adjust its potentiometer to 5.00V with a multimeter before connecting the ESP32.'
    ],
    tip: 'Never connect 7.4V directly to ESP32 3V3 or GPIO pins. Always verify the buck converter output reads 5.0V with a multimeter first.'
  },
  {
    num: 3,
    phase: 'car',
    badge: 'Car · Drivetrain',
    title: 'Mount & Wire Motor Driver (TB6612FNG / MX1508 / L298N)',
    desc: 'Position the motor driver at the rear-center top deck close to the battery and motor leads.',
    bullets: [
      'Connect Left motor pair to OUT1 / OUT2 (or AO1 / AO2 on TB6612FNG) and Right pair to OUT3 / OUT4 (BO1 / BO2).',
      'If using L298N: REMOVE the ENA and ENB jumper caps so ESP32 GPIO 25 and GPIO 13 can control PWM speed.',
      'Connect battery +7.4V (after switch) to L298N 12V/VM terminal and battery − to driver GND.',
      'Run a dedicated common GND wire from the motor driver GND to the ESP32 breadboard GND rail.'
    ],
    tip: 'If a side spins backward during the motor test, simply swap that side’s two motor wires at OUT1/OUT2 (or OUT3/OUT4)—no code change needed.'
  },
  {
    num: 4,
    phase: 'car',
    badge: 'Car · Brain & IMU',
    title: 'Place ESP32 DevKit & Optional MPU6050 on Center Deck',
    desc: 'Mount the microcontroller away from motor EMI and give the Wi-Fi PCB antenna clear air.',
    bullets: [
      'Press the 30-pin ESP32 DevKit v1 onto a mini breadboard mounted in the center of the top deck.',
      'Wire driver control pins: ENA→GPIO 25, IN1→26, IN2→27, IN3→32, IN4→33, ENB→13.',
      'If adding MPU6050 (recommended): mount it flat at the exact wheelbase center and wire VCC→3.3V, GND→GND, SDA→GPIO 21, SCL→GPIO 22.'
    ],
    tip: 'Avoid ESP32 strapping pins (GPIO 0, 2, 12, 15) and flash pins (6–11) so the board always boots cleanly and flashes reliably.'
  },
  {
    num: 5,
    phase: 'car',
    badge: 'Car · Front Pan',
    title: 'Mount Front SG90 Servo & Center the Horn',
    desc: 'The servo turns the ultrasonic sensor 90° to verify the open parking bay before turning.',
    bullets: [
      'Flash servo_sweep_test or set SERVO_FORWARD (90°) first so the SG90 moves to its exact center position.',
      'Mount the SG90 vertically at the front bumper center overhang (4–6 cm off the floor).',
      'Press the straight servo horn onto the spline pointing straight ahead, then secure with the tiny center screw.',
      'Wire SG90 Signal (orange/yellow) → GPIO 18, Red → 5V, Brown → GND.'
    ],
    tip: 'Place a 470–1000 µF electrolytic capacitor across the 5V and GND rails right next to the servo (long leg = +, stripe = −) to stop ESP32 brownout resets.'
  },
  {
    num: 6,
    phase: 'car',
    badge: 'Car · Sensing',
    title: 'Attach HC-SR04 / HC-SR04P Ultrasonic & Build Echo Divider',
    desc: 'Mount the dual-transducer sensor onto the servo horn facing cleanly down the corridor.',
    bullets: [
      'Mount the HC-SR04 bracket onto the centered SG90 horn using zip ties or hot glue so the transducers sit parallel to the floor.',
      'Wire VCC → 5V (or 3.3V if using HC-SR04P), GND → GND, TRIG → GPIO 19.',
      'For standard 5V HC-SR04: build the 1 kΩ + 2 kΩ resistor divider on the breadboard: ECHO → 1 kΩ → GPIO 34, and 2 kΩ from GPIO 34 → GND.'
    ],
    tip: 'Do NOT skip the voltage divider on a 5V HC-SR04—GPIO 34 is 3.3V-only and will degrade or fail if fed 5V directly.'
  },
  {
    num: 7,
    phase: 'car',
    badge: 'Car · Dress',
    title: 'Cable Management & Center-of-Gravity Check',
    desc: 'Tidy jumpers prevent snags on wheels or interference with the sweeping servo.',
    bullets: [
      'Bundle motor and power wires under the chassis slots or along the deck edges with zip ties.',
      'Leave gentle slack on the 4-wire ultrasonic ribbon so the SG90 sweeps freely from 0° to 180° without pulling pins loose.',
      'Lift the car from the center—it should sit level with slight rear bias for wheel traction.'
    ],
    tip: 'Keep ultrasonic jumper wires away from the ESP32 PCB antenna end to preserve full Wi-Fi range.'
  },
  {
    num: 8,
    phase: 'lot',
    badge: 'Lot · Structure',
    title: 'Construct L-Shaped Corridor & 3-Bay Parking Model',
    desc: 'Build the miniature parking lot board to match the firmware’s distance-mapped geometry.',
    bullets: [
      'Lay out a straight corridor ending at a flat end wall (used by the car’s front ultrasonic sensor as its longitudinal zero reference).',
      'Build 3 perpendicular parking bays on the right side (Slot 1 closest to gate), each ~20 cm wide with low divider walls.',
      'Mark the Gate Line across the corridor behind Slot 1 and leave a ~24–30 cm wide driving corridor.'
    ],
    tip: 'Use matte cardboard or foamboard for walls—glossy curved surfaces deflect ultrasonic echoes away at shallow angles.'
  },
  {
    num: 9,
    phase: 'lot',
    badge: 'Lot · Gantry',
    title: 'Assemble 12 cm Overhead Gantry & Mount 4× Lot Sensors',
    desc: 'Ceiling sensors verify occupancy independently from above using a height-band filter.',
    bullets: [
      'Build an overhead gantry spanning all 3 bays at exactly 12 cm above the floor (cone footprint ≈ 6.4 cm; space slot centers ≥ 6.7 cm apart).',
      'Mount 3 HC-SR04 sensors facing straight down over the center of Bays 1, 2, and 3, plus 3 status LEDs (with 220 Ω resistors).',
      'Mount the 4th Entry HC-SR04 on the LEFT wall at the gate line looking horizontally across the lane.'
    ],
    tip: 'If mounting the gantry higher than 12 cm, slide small cardboard tubes (~3 cm long) over the ultrasonic barrels to narrow the acoustic beam.'
  },
  {
    num: 10,
    phase: 'lot',
    badge: 'Lot · Controller',
    title: 'Wire Lot Controller ESP32 & 4× Echo Dividers',
    desc: 'Connect all 4 lot sensors and 3 status LEDs to the second ESP32 DevKit.',
    bullets: [
      'Wire Entry (TRIG 13 / ECHO 22) and Slots 1–3 (TRIG 27, 26, 14 / ECHO 35, 23, 34).',
      'Put a 1 kΩ + 2 kΩ voltage divider on ALL FOUR ECHO lines (unless using 3.3V HC-SR04P).',
      'Wire Slot 1–3 status LEDs to GPIO 25, 33, 32 via 220–330 Ω resistors to GND.',
      'Power the Lot ESP32 via USB 5V (feeds sensor VCC from VIN).'
    ],
    tip: 'Test the Lot ESP32 alone first by connecting your phone to Wi-Fi "VIT-SmartParking" (pass: park1234) and opening http://192.168.4.1.'
  },
  {
    num: 11,
    phase: 'test',
    badge: 'Test · Smoke Check',
    title: 'Multimeter Check, Firmware Flash & Wheels-Up Motor Test',
    desc: 'Verify voltages and motor directions safely with the wheels off the table.',
    bullets: [
      'With cells removed, check continuity between 5V/3.3V and GND to ensure zero dead shorts.',
      'Insert charged 18650 cells, flip power switch ON, and verify 5.0V at VIN and 3.3V at the ESP32 3V3 pin.',
      'Prop the car on a box so all 4 wheels spin in mid-air and flash step1_motor_test.ino to confirm Forward, Reverse, Left, and Right directions.'
    ],
    tip: 'If ESP32 resets when motors start, check battery charge (>7.4V) and confirm the 470 µF capacitor + separate 5V buck/power bank are connected.'
  },
  {
    num: 12,
    phase: 'test',
    badge: 'Test · Calibration',
    title: 'Calibrate Distances, Servo Angles & 90° Turn Trim',
    desc: 'Record your physical layout measurements once so autonomous parking hits center every run.',
    bullets: [
      'Set CALIBRATE_ONLY = true in parking_car.ino, open Serial Monitor (115200 baud), and place the car at Gate and Slots 1–3 to record GATE_FRONT_CM and SLOT_FRONT_CM[].',
      'Confirm side ultrasonic reading exceeds OPENING_CM (30 cm) opposite an open bay and drops below 20 cm beside a divider wall.',
      'Set CALIBRATE_ONLY = false, tune LEFT_TRIM / RIGHT_TRIM for straight tracking, and tune TURN_90_MS (or MPU6050 yaw target) for a crisp 90° turn.'
    ],
    tip: 'Log 5–10 runs per slot and tweak PARK_CM so the car stops cleanly inside the bay without touching the back wall.'
  }
];

const MANUAL_STORAGE_KEY = 'esp32_autopark_manual_done_v1';
let currentManualPhase = 'all';

function getCompletedSteps() {
  try {
    return JSON.parse(localStorage.getItem(MANUAL_STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveCompletedSteps(list) {
  try {
    localStorage.setItem(MANUAL_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota errors
  }
}

function updateManualProgress(completedList) {
  const count = completedList.length;
  const total = ASSEMBLY_STEPS.length;
  const pct = Math.round((count / total) * 100);
  const textEl = document.getElementById('manual-progress-text');
  const fillEl = document.getElementById('manual-progress-fill');
  if (textEl) textEl.textContent = `${count} / ${total} Steps Complete (${pct}%)`;
  if (fillEl) fillEl.style.width = `${pct}%`;
}

function renderAssemblyManual() {
  const grid = document.getElementById('manual-steps-grid');
  if (!grid) return;
  const completed = getCompletedSteps();
  const filtered = currentManualPhase === 'all'
    ? ASSEMBLY_STEPS
    : ASSEMBLY_STEPS.filter(s => s.phase === currentManualPhase);

  grid.innerHTML = filtered.map(step => {
    const isDone = completed.includes(step.num);
    return `
      <article class="card step-card ${isDone ? 'completed' : ''}" data-step="${step.num}">
        <div class="step-head">
          <div class="step-title-wrap">
            <span class="step-num">${isDone ? '✓' : step.num}</span>
            <div>
              <span class="tag tag-cyan" style="margin-bottom:4px;">${step.badge}</span>
              <h3 style="font-size:1rem;line-height:1.3;">${step.title}</h3>
            </div>
          </div>
          <label class="step-check-label">
            <input type="checkbox" class="step-checkbox" data-step-num="${step.num}" ${isDone ? 'checked' : ''} />
            <span>Done</span>
          </label>
        </div>
        <p class="step-body">${step.desc}</p>
        <ul class="step-bullets">
          ${step.bullets.map(b => `<li>${b}</li>`).join('')}
        </ul>
        <div class="step-tip"><strong>Pro Check:</strong> ${step.tip}</div>
      </article>
    `;
  }).join('');

  grid.querySelectorAll('.step-checkbox').forEach(cb => {
    cb.addEventListener('change', () => {
      const num = Number(cb.dataset.stepNum);
      let list = getCompletedSteps();
      if (cb.checked && !list.includes(num)) list.push(num);
      if (!cb.checked) list = list.filter(x => x !== num);
      saveCompletedSteps(list);
      renderAssemblyManual();
    });
  });

  updateManualProgress(completed);
}

// ---------------- 4. INSPECTOR UI ----------------------------------------
function selectPart(key) {
  const info = PARTS_INFO[key];
  if (!info) return;
  document.getElementById('part-title').textContent = info.title;
  document.getElementById('part-desc').textContent = info.desc;
  document.getElementById('part-location').textContent = info.location;
  document.getElementById('part-cost').textContent = info.cost;
  document.getElementById('part-pins').textContent = info.pins;
  document.getElementById('part-why').textContent = info.why;

  document.querySelectorAll('.chip').forEach(c => {
    c.classList.toggle('active', c.dataset.part === key);
  });

  highlightThreePart(key);
}

function initChips() {
  const wrap = document.getElementById('part-chips');
  const labels = {
    esp32: 'ESP32 DevKit',
    driver: 'Motor Driver',
    servo: 'SG90 Servo',
    ultrasonic: 'HC-SR04',
    motors: '4× TT Motors',
    battery: '2× 18650 Pack',
    gyro: 'MPU6050 Gyro',
    gantry: 'Lot Gantry'
  };
  wrap.innerHTML = Object.entries(labels).map(([k, v]) =>
    `<button class="chip ${k === 'esp32' ? 'active' : ''}" data-part="${k}">${v}</button>`
  ).join('');
  wrap.addEventListener('click', e => {
    const btn = e.target.closest('.chip');
    if (btn) selectPart(btn.dataset.part);
  });
}

// ---------------- 5. THREE.JS 3D SCENE & AUTO-PARK SIMULATOR -------------
let scene, camera, renderer, controls;
let carRoot, lotRoot, servoHeadGroup, wifiWaveMesh;
let bay1LedMesh;
const partMeshes = {}; // key -> array of THREE.Mesh for highlight & raycast
const explodeItems = []; // { obj, basePos, explodeOffset }
let isExploded = false;
let explodeProgress = 0;
let sceneMode = 'car'; // 'car' | 'lot'
let simRunning = false;
let simTime = 0;
let highlightedKey = 'esp32';

function highlightThreePart(key) {
  highlightedKey = key;
  Object.entries(partMeshes).forEach(([k, meshes]) => {
    meshes.forEach(m => {
      if (m.material && m.material.emissive) {
        m.material.emissive.setHex(k === key ? 0x0ea5e9 : 0x000000);
        m.material.emissiveIntensity = k === key ? 0.55 : 0;
      }
    });
  });
}

function registerPart(key, mesh) {
  mesh.userData.partKey = key;
  if (!partMeshes[key]) partMeshes[key] = [];
  partMeshes[key].push(mesh);
}

function addExplodable(obj, offsetY) {
  explodeItems.push({ obj, baseY: obj.position.y, offsetY });
}

function buildThreeScene() {
  const container = document.getElementById('three-container');
  if (typeof THREE === 'undefined') {
    container.innerHTML = `
      <div style="padding:32px;text-align:center;color:#94a3b8;">
        <h3 style="color:#38bdf8;margin-bottom:8px;">3D WebGL Preview Offline</h3>
        <p>Connect to the internet to load interactive Three.js WebGL controls, or view the pre-rendered 3D CAD images directly below.</p>
      </div>`;
    return;
  }

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 200);
  camera.position.set(11, 9, 12);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  container.prepend(renderer.domElement);

  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.maxPolarAngle = Math.PI / 2 - 0.04;

  // Lights
  scene.add(new THREE.AmbientLight(0xcbd5e1, 0.75));
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.15);
  dirLight.position.set(14, 22, 12);
  dirLight.castShadow = true;
  scene.add(dirLight);
  const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.55);
  rimLight.position.set(-12, 8, -10);
  scene.add(rimLight);

  // Subtle floor grid
  const grid = new THREE.GridHelper(50, 50, 0x1e293b, 0x0f172a);
  grid.position.y = -0.02;
  scene.add(grid);

  // ---- Build Robot Car Group (20 x 20 cm => 4 x 4 units, 1 unit = 5 cm) ----
  carRoot = new THREE.Group();
  scene.add(carRoot);

  // Chassis Deck (Middle layer)
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.3 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 4.0), deckMat);
  deck.position.y = 1.15;
  deck.castShadow = true;
  carRoot.add(deck);
  addExplodable(deck, 0.0);

  // 4x TT Motors + Wheels (Bottom layer)
  const motorMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.4 });
  const wheelPositions = [
    [-1.65, 0.65, 1.25],
    [1.65, 0.65, 1.25],
    [-1.65, 0.65, -1.25],
    [1.65, 0.65, -1.25]
  ];
  wheelPositions.forEach(([wx, wy, wz]) => {
    const motor = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.52, 1.15), motorMat.clone());
    motor.position.set(wx > 0 ? wx - 0.35 : wx + 0.35, wy + 0.18, wz);
    registerPart('motors', motor);
    carRoot.add(motor);
    addExplodable(motor, -0.9);

    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(wx + (wx > 0 ? 0.28 : -0.28), wy, wz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.36, 24), tireMat.clone());
    tire.rotation.z = Math.PI / 2;
    registerPart('motors', tire);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.38, 12), rimMat.clone());
    rim.rotation.z = Math.PI / 2;
    wheelGroup.add(tire, rim);
    carRoot.add(wheelGroup);
    addExplodable(wheelGroup, -1.3);
  });

  // 2x 18650 Battery Pack (Rear Bay)
  const battGroup = new THREE.Group();
  battGroup.position.set(0, 1.48, -1.35);
  const holder = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.35, 1.05),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 })
  );
  const cell1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 1.5, 16),
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.3 })
  );
  cell1.rotation.z = Math.PI / 2;
  cell1.position.set(0, 0.12, -0.23);
  const cell2 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 1.5, 16),
    new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.3 })
  );
  cell2.rotation.z = Math.PI / 2;
  cell2.position.set(0, 0.12, 0.23);
  [holder, cell1, cell2].forEach(m => registerPart('battery', m));
  battGroup.add(holder, cell1, cell2);
  carRoot.add(battGroup);
  addExplodable(battGroup, -0.6);

  // ESP32 DevKit on Mini Breadboard (Center Top)
  const espGroup = new THREE.Group();
  espGroup.position.set(0, 1.42, 0.35);
  const breadboard = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 0.18, 1.15),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 })
  );
  const espBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.12, 0.7),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.4 })
  );
  espBoard.position.y = 0.17;
  const rfShield = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.08, 0.46),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.2 })
  );
  rfShield.position.set(-0.28, 0.25, 0);
  [breadboard, espBoard, rfShield].forEach(m => registerPart('esp32', m));
  espGroup.add(breadboard, espBoard, rfShield);
  carRoot.add(espGroup);
  addExplodable(espGroup, 1.6);

  // Motor Driver Module (Rear-Center Top)
  const driverGroup = new THREE.Group();
  driverGroup.position.set(0, 1.38, -0.5);
  const driverPcb = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.12, 0.95),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 })
  );
  const heatsink = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.45, 0.28),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.3 })
  );
  heatsink.position.set(0, 0.26, -0.2);
  [driverPcb, heatsink].forEach(m => registerPart('driver', m));
  driverGroup.add(driverPcb, heatsink);
  carRoot.add(driverGroup);
  addExplodable(driverGroup, 1.3);

  // Optional MPU6050 Gyro Module (Next to ESP32)
  const gyroMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.1, 0.45),
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 })
  );
  gyroMesh.position.set(1.15, 1.35, 0.35);
  registerPart('gyro', gyroMesh);
  carRoot.add(gyroMesh);
  addExplodable(gyroMesh, 1.9);

  // SG90 Servo + HC-SR04 Ultrasonic Head (Front Center Overhang, +Z is forward)
  servoHeadGroup = new THREE.Group();
  servoHeadGroup.position.set(0, 1.48, 1.95);
  const servoBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.56, 0.26),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3 })
  );
  registerPart('servo', servoBody);
  servoHeadGroup.add(servoBody);

  const ultrasonicGroup = new THREE.Group();
  ultrasonicGroup.position.set(0, 0.42, 0.08);
  const sonicPcb = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.52, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35 })
  );
  const eyeL = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.2, 0.28, 20),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.2 })
  );
  eyeL.rotation.x = Math.PI / 2;
  eyeL.position.set(-0.32, 0, 0.16);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.32;
  [sonicPcb, eyeL, eyeR].forEach(m => registerPart('ultrasonic', m));
  ultrasonicGroup.add(sonicPcb, eyeL, eyeR);
  servoHeadGroup.add(ultrasonicGroup);
  carRoot.add(servoHeadGroup);
  addExplodable(servoHeadGroup, 1.45);

  // Wi-Fi pulse torus above car (visible during simulation)
  wifiWaveMesh = new THREE.Mesh(
    new THREE.TorusGeometry(0.85, 0.04, 12, 32),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0 })
  );
  wifiWaveMesh.rotation.x = Math.PI / 2;
  wifiWaveMesh.position.set(0, 2.5, 0);
  carRoot.add(wifiWaveMesh);

  // ---- Build Smart Parking Lot Group (Hidden in 'car' mode, shown in 'lot' mode) ----
  lotRoot = new THREE.Group();
  lotRoot.visible = false;
  scene.add(lotRoot);

  const floorMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
  const lotFloor = new THREE.Mesh(new THREE.BoxGeometry(26, 0.2, 26), floorMat);
  lotFloor.position.set(4, -0.1, 4);
  lotRoot.add(lotFloor);

  // Corridor End Wall (far Z)
  const endWall = new THREE.Mesh(new THREE.BoxGeometry(22, 1.8, 0.4), wallMat);
  endWall.position.set(4, 0.9, 14);
  lotRoot.add(endWall);

  // Left Wall + Entry Ultrasonic Sensor
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.8, 22), wallMat);
  leftWall.position.set(-3.2, 0.9, 3);
  lotRoot.add(leftWall);

  const entrySensor = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 0.6, 1.2),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8 })
  );
  entrySensor.position.set(-2.9, 1.1, -2.5);
  registerPart('gantry', entrySensor);
  lotRoot.add(entrySensor);

  // 3 Parking Bays on the Right (+X side) with divider walls
  const bayZPositions = [3.5, 8.0, 12.2];
  [-0.8, 5.8, 10.1].forEach(zDiv => {
    const div = new THREE.Mesh(new THREE.BoxGeometry(6.5, 1.2, 0.25), wallMat);
    div.position.set(7.2, 0.6, zDiv);
    lotRoot.add(div);
  });

  // Back wall behind bays
  const bayBackWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.8, 16), wallMat);
  bayBackWall.position.set(10.6, 0.9, 6.8);
  lotRoot.add(bayBackWall);

  // Overhead Gantry (at height ~4.8 units scaled for visual clarity)
  const gantryBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.35, 0.35, 14.5),
    new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.5 })
  );
  gantryBar.position.set(7.4, 4.6, 7.2);
  registerPart('gantry', gantryBar);
  lotRoot.add(gantryBar);

  bayZPositions.forEach((bz, idx) => {
    const ceilingSonic = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 0.22, 1.0),
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8 })
    );
    ceilingSonic.position.set(7.4, 4.35, bz);
    registerPart('gantry', ceilingSonic);
    lotRoot.add(ceilingSonic);

    const isOccupiedInitially = idx === 1; // Bay 2 occupied by parked dummy car
    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 16, 16),
      new THREE.MeshBasicMaterial({ color: isOccupiedInitially ? 0xf43f5e : 0x10b981 })
    );
    led.position.set(7.0, 4.6, bz);
    lotRoot.add(led);
    if (idx === 0) bay1LedMesh = led;

    if (isOccupiedInitially) {
      const parkedDummy = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 1.1, 2.2),
        new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.4 })
      );
      parkedDummy.position.set(7.6, 0.65, bz);
      lotRoot.add(parkedDummy);
    }
  });

  // Lot Controller ESP32 Board outside gate
  const lotEsp = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.25, 2.0),
    new THREE.MeshStandardMaterial({ color: 0x0f172a })
  );
  lotEsp.position.set(-5.0, 0.2, -2.5);
  registerPart('gantry', lotEsp);
  lotRoot.add(lotEsp);

  // Raycasting for Click-to-Inspect 3D parts
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downPos = { x: 0, y: 0 };

  renderer.domElement.addEventListener('pointerdown', e => {
    downPos = { x: e.clientX, y: e.clientY };
  });

  renderer.domElement.addEventListener('pointerup', e => {
    const dx = e.clientX - downPos.x;
    const dy = e.clientY - downPos.y;
    if (Math.hypot(dx, dy) > 6) return; // ignore orbit drags
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(scene.children, true);
    const hit = hits.find(h => h.object.userData && h.object.userData.partKey);
    if (hit) selectPart(hit.object.userData.partKey);
  });

  window.addEventListener('resize', () => {
    if (!container || !renderer) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  });

  highlightThreePart('esp32');
  animateThree();
}

function animateThree() {
  requestAnimationFrame(animateThree);
  if (!renderer) return;

  // Smooth explode interpolation
  const targetExplode = isExploded ? 1 : 0;
  explodeProgress += (targetExplode - explodeProgress) * 0.1;
  explodeItems.forEach(item => {
    item.obj.position.y = item.baseY + item.offsetY * explodeProgress;
  });

  // Autonomous Parking Simulation state machine
  const statusEl = document.getElementById('sim-status');
  if (simRunning) {
    simTime += 0.016;
    if (simTime < 2.0) {
      // Phase 1: APPROACH_GATE
      const t = simTime / 2.0;
      carRoot.position.set(0, 0, -6.5 + t * 4.0);
      carRoot.rotation.y = 0;
      servoHeadGroup.rotation.y = 0;
      statusEl.textContent = 'State: APPROACH_GATE → Driving to entry line...';
    } else if (simTime < 3.4) {
      // Phase 2: AT_GATE (Wi-Fi GO:1)
      carRoot.position.set(0, 0, -2.5);
      wifiWaveMesh.material.opacity = 0.5 + 0.4 * Math.sin(simTime * 14);
      wifiWaveMesh.scale.setScalar(1 + 0.4 * ((simTime * 2) % 1));
      statusEl.textContent = 'State: AT_GATE → Wi-Fi handshake GET /car/cmd → GO:1';
    } else if (simTime < 5.6) {
      // Phase 3: GOTO_SLOT 1
      wifiWaveMesh.material.opacity = 0;
      const t = (simTime - 3.4) / 2.2;
      carRoot.position.set(0, 0, -2.5 + t * 6.0);
      statusEl.textContent = 'State: GOTO_SLOT → Measuring front wall distance to Bay 1...';
    } else if (simTime < 7.0) {
      // Phase 4: VERIFY (Servo sweeps sideways toward Bay 1)
      carRoot.position.set(0, 0, 3.5);
      const t = Math.sin(((simTime - 5.6) / 1.4) * Math.PI);
      servoHeadGroup.rotation.y = t * (Math.PI / 2);
      statusEl.textContent = 'State: VERIFY → SG90 Servo scanning Bay 1 opening (>30 cm)...';
    } else if (simTime < 8.4) {
      // Phase 5: TURNING 90° right (+X)
      servoHeadGroup.rotation.y = 0;
      const t = (simTime - 7.0) / 1.4;
      carRoot.rotation.y = t * (Math.PI / 2);
      statusEl.textContent = 'State: TURNING → Turning 90° into Bay 1 (Gyro/Timed)...';
    } else if (simTime < 10.4) {
      // Phase 6: ENTERING bay 1
      const t = (simTime - 8.4) / 2.0;
      carRoot.rotation.y = Math.PI / 2;
      carRoot.position.set(t * 7.2, 0, 3.5);
      statusEl.textContent = 'State: ENTERING → Creeping to PARK_CM clearance...';
    } else {
      // Phase 7: PARKED!
      carRoot.position.set(7.2, 0, 3.5);
      carRoot.rotation.y = Math.PI / 2;
      if (bay1LedMesh) bay1LedMesh.material.color.setHex(0xf43f5e);
      wifiWaveMesh.material.opacity = 0.35;
      statusEl.textContent = 'State: PARKED ✓ → Ceiling ultrasonic confirmed Bay 1 Occupied!';
      if (simTime > 12.2) simRunning = false;
    }
  } else if (sceneMode === 'car') {
    carRoot.position.set(0, 0, 0);
    carRoot.rotation.y = 0;
    wifiWaveMesh.material.opacity = 0;
  }

  controls.update();
  renderer.render(scene, camera);
}

function setSceneMode(mode) {
  sceneMode = mode;
  document.getElementById('btn-scene-car').classList.toggle('active', mode === 'car');
  document.getElementById('btn-scene-lot').classList.toggle('active', mode === 'lot');

  if (lotRoot) lotRoot.visible = mode === 'lot';
  if (mode === 'car') {
    simRunning = false;
    if (camera && controls) {
      camera.position.set(9.5, 7.5, 10.5);
      controls.target.set(0, 1.2, 0);
    }
    document.getElementById('sim-status').textContent = 'State: IDLE — Drag to rotate · Click any 3D component';
  } else {
    if (camera && controls) {
      camera.position.set(-14, 15, -13);
      controls.target.set(3, 1, 5);
    }
  }
}

// ---------------- 6. EVENT WIRING & INITIALIZATION -----------------------
document.addEventListener('DOMContentLoaded', () => {
  initChips();
  selectPart('esp32');
  renderBOM();
  renderWiring('car');
  renderAssemblyManual();
  buildThreeScene();

  // Assembly Manual phase filter & reset
  document.querySelectorAll('[data-phase]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-phase]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentManualPhase = btn.dataset.phase;
      renderAssemblyManual();
    });
  });

  const resetManualBtn = document.getElementById('btn-reset-manual');
  if (resetManualBtn) {
    resetManualBtn.addEventListener('click', () => {
      saveCompletedSteps([]);
      renderAssemblyManual();
    });
  }

  // BOM Tier buttons
  document.querySelectorAll('[data-tier]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-tier]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentTier = btn.dataset.tier;
      renderBOM();
    });
  });

  // Currency buttons
  document.querySelectorAll('[data-currency]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-currency]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentCurrency = btn.dataset.currency;
      renderBOM();
    });
  });

  // BOM Add-on checkboxes
  ['opt-lot', 'opt-gyro', 'opt-encoders'].forEach(id => {
    document.getElementById(id).addEventListener('change', renderBOM);
  });

  // Wiring Tabs
  document.querySelectorAll('[data-wiring]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-wiring]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderWiring(btn.dataset.wiring);
    });
  });

  // 3D Toolbar Controls
  document.getElementById('btn-scene-car').addEventListener('click', () => setSceneMode('car'));
  document.getElementById('btn-scene-lot').addEventListener('click', () => setSceneMode('lot'));

  document.getElementById('btn-explode').addEventListener('click', function () {
    isExploded = !isExploded;
    this.classList.toggle('active', isExploded);
    this.textContent = isExploded ? 'Assemble Layers' : 'Explode Layers';
  });

  document.getElementById('btn-simulate').addEventListener('click', () => {
    isExploded = false;
    document.getElementById('btn-explode').classList.remove('active');
    document.getElementById('btn-explode').textContent = 'Explode Layers';
    setSceneMode('lot');
    if (bay1LedMesh) bay1LedMesh.material.color.setHex(0x10b981);
    simTime = 0;
    simRunning = true;
  });

  document.getElementById('btn-reset-cam').addEventListener('click', () => {
    setSceneMode(sceneMode);
  });

  // Lightbox Modal for 3D Render Images
  const modal = document.getElementById('img-modal');
  const modalImg = document.getElementById('modal-img');
  const modalCap = document.getElementById('modal-caption-text');

  document.querySelectorAll('.gallery-img-wrap').forEach(wrap => {
    wrap.addEventListener('click', () => {
      const img = wrap.querySelector('img');
      modalImg.src = img.src;
      modalCap.textContent = wrap.dataset.caption || img.alt;
      modal.classList.add('open');
    });
  });

  document.getElementById('modal-close').addEventListener('click', () => modal.classList.remove('open'));
  modal.addEventListener('click', e => {
    if (e.target === modal) modal.classList.remove('open');
  });
});
