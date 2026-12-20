# Hardware Assembly Manual — ESP32 Autonomous Parking Robot & Smart Lot

This step-by-step manual explains how to physically assemble every component of the **4WD ESP32 Self-Parking Robot** and the **Smart Parking Lot Controller**, based on [`saathvik-19/self-parkingcar`](https://github.com/saathvik-19/self-parkingcar) with recommended reliability and cost upgrades.

---

## Tools & Safety Rules Before You Start

- **Tools needed:** Small Phillips screwdriver, wire stripper/cutter, digital multimeter, double-sided foam tape or hot glue, zip ties.
- **Safety Rule 1 (Batteries Out):** Keep the `2× 18650` Li-ion cells **out of the holder** until Step 11.
- **Safety Rule 2 (3.3V Protection):** Standard `HC-SR04` sensors output **5 V** on `ECHO`, which can damage 3.3 V ESP32 GPIOs. Always use a **1 kΩ + 2 kΩ voltage divider** (`ECHO → 1 kΩ → GPIO`, and `GPIO → 2 kΩ → GND`), or use native 3.3 V `HC-SR04P` modules.
- **Safety Rule 3 (Common Ground):** Every subsystem (`18650` battery `−`, motor driver `GND`, ESP32 `GND`, servo `GND`, and ultrasonic `GND`) must share a common ground.

---

## Part A: Robot Car Assembly (Steps 1–7)

### Step 1: Mount the 4× TT Gear Motors & 65 mm Wheels
1. Attach all 4 yellow TT gear motors to the underside corners of the `20 × 20 cm` chassis using T-brackets and M3 bolts (or zip ties / hot glue on cardboard).
2. Confirm all 4 shafts are perpendicular (`90°`) to the centerline so the car tracks straight.
3. Push the 4× 65 mm wheels onto the motor D-shafts, leaving ~3 mm clearance from the chassis edge.
4. Wire **Left-Front + Left-Rear** motors in parallel, and **Right-Front + Right-Rear** motors in parallel.
   - *Tip:* Briefly touch a single 3.7 V cell across each side pair to confirm both wheels on that side spin in the **same** forward direction.

### Step 2: Mount the 2× 18650 Battery Holder & Power Switch (Rear Axle)
1. Mount the `2× 18650` holder at the rear of the chassis over the rear wheels for maximum traction.
2. Wire an SPST toggle switch inline on the `+7.4 V` red lead.
3. *(Recommended Upgrade)* Mount an **LM2596 5 V Buck Converter** beside the holder, power it temporarily, and turn its trim-pot until a multimeter reads **5.00 V** on `OUT+` before connecting the ESP32.

### Step 3: Mount & Wire the Motor Driver (`TB6612FNG` / `MX1508` / `L298N`)
1. Place the motor driver on the rear-center top deck near the battery and motor leads.
2. Connect the Left motor pair to `OUT1 / OUT2` (`AO1 / AO2`) and Right motor pair to `OUT3 / OUT4` (`BO1 / BO2`).
3. If using `L298N`, **remove the `ENA` and `ENB` jumper caps** so ESP32 PWM pins can control motor speed.
4. Connect switched `+7.4 V` to driver `VM / 12V`, battery `−` to driver `GND`, and run a common `GND` jumper to the breadboard ground rail.

### Step 4: Mount the ESP32 DevKit v1 & Optional MPU6050 Gyro (Center Deck)
1. Seat the **30-pin ESP32 DevKit v1** onto a mini breadboard in the center of the top deck with the PCB Wi-Fi antenna facing unobstructed air.
2. Wire motor control pins (avoiding strapping pins `0, 2, 12, 15` and flash pins `6–11`):
   - `GPIO 25` → `ENA` / `PWMA` (Left PWM)
   - `GPIO 26` → `IN1` (`AIN1`)
   - `GPIO 27` → `IN2` (`AIN2`)
   - `GPIO 32` → `IN3` (`BIN1`)
   - `GPIO 33` → `IN4` (`BIN2`)
   - `GPIO 13` → `ENB` / `PWMB` (Right PWM)
3. *(Recommended Upgrade)* Mount the **MPU6050** flat near the center of rotation:
   - `VCC → 3.3V`, `GND → GND`, `SDA → GPIO 21`, `SCL → GPIO 22`.

### Step 5: Mount & Center the Front SG90 Micro Servo
1. Center the SG90 horn to `90°` (`SERVO_FORWARD`) before mounting the sensor so it doesn't hit mechanical end-stops.
2. Mount the SG90 vertically at the front bumper center (`4–6 cm` above the floor).
3. Wire `Signal → GPIO 18`, `Red → 5V`, `Brown → GND`.
4. Place a **470–1000 µF electrolytic capacitor** across `5V` and `GND` right next to the servo (`+` long leg to `5V`, stripe `−` leg to `GND`) to prevent brownout resets.

### Step 6: Mount the HC-SR04 Ultrasonic & Echo Divider
1. Attach the HC-SR04 onto the centered SG90 horn using zip ties or hot glue, facing straight ahead parallel to the floor.
2. Wire `VCC → 5V` (`3.3V` for `HC-SR04P`), `GND → GND`, `TRIG → GPIO 19`.
3. For 5 V `HC-SR04`, wire the divider: `ECHO → 1 kΩ → GPIO 34`, and `GPIO 34 → 2 kΩ → GND`.

### Step 7: Cable Management & Balance Check
1. Tie down loose motor wires underneath or along chassis slots so nothing rubs the tires.
2. Leave gentle slack in the 4 ultrasonic wires so the SG90 rotates freely `0°–180°`.

---

## Part B: Smart Parking Lot & Gantry Assembly (Steps 8–10)

### Step 8: Build the L-Shaped Corridor & 3 Parking Bays
1. Build a straight corridor leading to a flat **end wall** (used by the car's front sensor for longitudinal position).
2. Create **3 perpendicular parking bays** on the right side (`Slot 1` closest to the gate), separated by low divider walls.
3. Mark the **Gate Line** across the corridor behind Slot 1 and maintain a `24–30 cm` wide corridor.

### Step 9: Build the 12 cm Overhead Gantry & Mount 4× Lot Sensors
1. Construct an overhead gantry spanning the 3 bays at **12 cm height** above the floor (ultrasonic cone footprint ≈ `6.4 cm`; keep slot centers ≥ `6.7 cm` apart).
2. Mount 3 downward-facing HC-SR04 sensors centered over Bays 1, 2, and 3, plus 3 status LEDs (`220–330 Ω` resistors in series).
3. Mount the 4th Entry HC-SR04 on the **left corridor wall** at the gate line looking across the lane (`ENTRY_TRIGGER_CM = 15 cm`).

### Step 10: Wire the Lot Controller ESP32
| Lot ESP32 GPIO | Connected To | Notes |
|---|---|---|
| `13 / 22` | Entry Sensor `TRIG / ECHO` | Use `1 kΩ + 2 kΩ` divider on `ECHO` |
| `27 / 35` | Slot 1 Ceiling `TRIG / ECHO` | Use `1 kΩ + 2 kΩ` divider on `ECHO` |
| `26 / 23` | Slot 2 Ceiling `TRIG / ECHO` | Use `1 kΩ + 2 kΩ` divider on `ECHO` |
| `14 / 34` | Slot 3 Ceiling `TRIG / ECHO` | Use `1 kΩ + 2 kΩ` divider on `ECHO` |
| `25 / 33 / 32` | Slot 1 / 2 / 3 LEDs | Through `220–330 Ω` resistors to `GND` |

---

## Part C: Power-On Smoke Test & Calibration (Steps 11–12)

### Step 11: Multimeter Verification & Wheels-Up Motor Test
1. With batteries removed, test continuity between `5V`/`3.3V` and `GND` (confirm no short circuit).
2. Insert charged 18650 cells, flip the power switch ON, and verify **5.0 V** at `VIN` and **3.3 V** at the ESP32 `3V3` pin.
3. Prop the car on a small box (wheels in the air) and flash `step1_motor_test.ino` to verify Forward, Reverse, Left, and Right spin directions.

### Step 12: Calibrate Layout Distances & Trim
1. Set `CALIBRATE_ONLY = true` in `parking_car.ino` and open Serial Monitor (`115200` baud).
2. Place the car on the Gate line and centered on Slots 1, 2, and 3 to record `GATE_FRONT_CM` and `SLOT_FRONT_CM[]`.
3. Verify the side ultrasonic reading is `> OPENING_CM (30 cm)` opposite an open slot and `< 20 cm` beside a wall.
4. Set `CALIBRATE_ONLY = false`, tune `LEFT_TRIM` / `RIGHT_TRIM` for straight driving, and tune `TURN_90_MS` (or MPU6050 yaw target) for a clean `90°` turn.
