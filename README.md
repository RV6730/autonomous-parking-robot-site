# ESP32 Autonomous Parking Robot — 3D Blueprint & Low-Cost Guide

An interactive 3D engineering guide, low-cost BOM & cost optimizer, ESP32 pinout/placement reference, and real-world use-case showcase for building an autonomous self-parking 4WD robot inspired by [`saathvik-19/self-parkingcar`](https://github.com/saathvik-19/self-parkingcar).

![3D Assembled ESP32 Robot](assets/robot_3d_assembled.jpg)

## Features

- **Interactive 3D CAD Explorer & Simulator (`Three.js`):** Orbit, zoom, toggle **Explode Layers**, click components in 3D to view mounting locations & pinouts, and run **Simulate Auto-Park** to watch the full gate-to-slot autonomous sequence.
- **3D Engineering Renders:** Assembled robot view, exploded layer stack, and full L-shaped smart parking lot diorama with overhead 12 cm gantry sensors.
- **Low-Cost BOM & Tier Calculator:** Compare **Recommended Precision** (`TB6612FNG + HC-SR04P + MPU6050 + LM2596`), **Ultra-Budget** (`MX1508`), and **Repo Exact Baseline** (`L298N`) in INR (`₹`) or USD (`$`).
- **Component Placement & Wiring Guide:** GPIO pinouts for Car ESP32, Lot Controller ESP32, and upgrades (avoiding boot-strap pins 0, 2, 12, 15 and protecting 3.3V ECHO pins).
- **Step-by-Step Assembly Manual:** Interactive 12-step build checklist inside the web app plus a printable [`ASSEMBLY_MANUAL.md`](ASSEMBLY_MANUAL.md).
- **Use Cases:** Smart parking garages, warehouse AGVs, EV wireless charging alignment, hospital delivery carts, and STEM multi-bot testbeds.

## Quick Start

```bash
npm start
```

Then open [http://localhost:3000](http://localhost:3000) in your browser (or open `index.html` directly).

## 3D Visuals

| Assembled 3D Robot | Exploded 3D Layers | Smart Parking Lot 3D |
|---|---|---|
| ![Assembled](assets/robot_3d_assembled.jpg) | ![Exploded](assets/robot_3d_exploded.jpg) | ![Smart Lot](assets/smart_lot_3d_system.jpg) |

## Reference Architecture

Inspired by [saathvik-19/self-parkingcar](https://github.com/saathvik-19/self-parkingcar) (MIT License).
