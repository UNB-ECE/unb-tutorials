/**
 * Riverside Smart Dimension Check Station: mystery system program
 *
 * Flash onto the station's UNB Development Board. Students test the station
 * to work out its rule: PASS when the object's height, rounded to the
 * nearest cm, is at most HEIGHT_LIMIT_CM (6 cm, so up to about 6.4 cm).
 *
 * Extensions:
 *   - unbdev-board  github:UNB-ECE/pxt-unbdev-board#v0.5.2
 *   - i2cLCD1602    github:makecode-extensions/i2cLCD1602
 *
 * Wiring:
 *   Sensor Trig / Echo     P0 / P8
 *   Sensor VCC / GND       3.3V / GND
 *   Servo gate             Servo 2 header (P1)
 *   Lights                 BLiXel 1 red (FAIL), 3 yellow (checking), 5 green (PASS)
 *   LCD SDA / SCL          P20 / P19
 *   LCD VCC / GND          +5V / GND of Servo 1 or 3 header (power adapter on)
 *
 * Mount the HC-SR04 12-19 cm above the floor, pointing straight down at the
 * spot where objects sit. Power on with the station EMPTY: it measures the
 * floor first ("Initializing..."), then shows "Ready".
 *
 * Buttons:
 *   - B: check the object.
 *   - A: recalibrate (station empty only).
 *
 * Data Viewer over USB plots "raw", "filtered" and "height" (mm).
 */

const HEIGHT_LIMIT_CM = 6

// ---------------- Pins ----------------
const TRIG = DigitalPin.P0
const ECHO = DigitalPin.P8
const GATE_SERVO = AnalogPin.P1
const RED_BLIXEL = UNBdevBLiXelIndex.One
const YELLOW_BLIXEL = UNBdevBLiXelIndex.Three
const GREEN_BLIXEL = UNBdevBLiXelIndex.Five
const LCD_ADDR = 39                 // 0x27; use 63 (0x3F) for the other LCD type

// ---------------- Sensor settings (mm) ----------------
const SENSOR_HEIGHT_MM = 0          // 0 = measure the floor at power-up
const MEASURE_INTERVAL_MS = 100
const PULSE_TIMEOUT_US = 30000
const MAX_STABLE_MM = 20
const STABLE_COUNT = 1
const JUMP_COUNT = 3
const KF_MEASURE_ERR = 2
const KF_ESTIMATE_ERR = 2
const KF_Q = 0.1
const KF_MIN_ERR = 0.5
const NO_ECHO_LIMIT = 20            // timeouts in a row (2 s) before "System error"
const CAL_PINGS = 20
const CAL_MIN_ECHOES = 5
const ECHO_BUSY_MAX_MS = 250

// ---------------- Station settings ----------------
const GATE_CLOSED_DEG = 0
const GATE_OPEN_DEG = 90
const PRESENT_MM = 8
const PRESENT_READINGS = 3
const EMPTY_LOOPS_TO_RESET = 10
const CHECK_PINGS = 20
const CLUSTER_MIN = 4
const CLUSTER_MM = 3
const HEIGHT_CORRECTION_MM = 0      // subtracted from every height; set it if readings are off

// ---------------- State ----------------
const S_READY = 0
const S_PRESENT = 1
const S_ACCEPTED = 2
const S_REJECTED = 3
const S_CHECK_FAILED = 4

let state = S_READY
let sensorHeightMm = 0              // 0 = not calibrated
let emptyCount = 0
let seenCount = 0
let checkRequested = false
let instructorRequested = false
let lastHeight = 0                  // cm

let currentHeight = 0
let lastStableHeight = -1
let stabilityCounter = 0
let jumpCounter = 0
let jumpValue = 0
let timeoutsInRow = 0
let lastPingMm = 0
let noEchoShown = false
let lastMeasureTime = 0
let kfErrEstimate = KF_ESTIMATE_ERR
let kfLastEstimate = 0
let recent: number[] = []
let lastMedian = 0

// ---------------- Sensor ----------------
// Wait for the sensor to finish listening for the last ping (Echo high)
function waitSensorQuiet() {
    let start = control.millis()
    while (pins.digitalReadPin(ECHO) == 1 && control.millis() - start < ECHO_BUSY_MAX_MS) {
        basic.pause(1)
    }
}

// Distance in mm, or 0 for no echo
function pingMm(): number {
    waitSensorQuiet()
    pins.digitalWritePin(TRIG, 0)
    control.waitMicros(5)
    pins.digitalWritePin(TRIG, 1)
    control.waitMicros(10)
    pins.digitalWritePin(TRIG, 0)
    let duration = pins.pulseIn(ECHO, PulseValue.High, PULSE_TIMEOUT_US)
    return Math.round(duration * 0.343 / 2)
}

function measureHeight(): number {
    let distance = pingMm()
    lastPingMm = distance
    if (distance == 0) {
        timeoutsInRow += 1
        return lastStableHeight == -1 ? 0 : lastStableHeight
    }
    timeoutsInRow = 0
    return Math.constrain(sensorHeightMm - distance, 0, sensorHeightMm)
}

// Median of the last 3 heights removes single stray echoes
function median3(value: number): number {
    recent.push(value)
    if (recent.length > 3) recent.shift()
    let sorted = recent.slice(0)
    sorted.sort((a, b) => a - b)
    return sorted[Math.idiv(sorted.length - 1, 2)]
}

function kalmanUpdate(measurement: number): number {
    let gain = kfErrEstimate / (kfErrEstimate + KF_MEASURE_ERR)
    let estimate = kfLastEstimate + gain * (measurement - kfLastEstimate)
    kfErrEstimate = (1 - gain) * kfErrEstimate + Math.abs(kfLastEstimate - estimate) * KF_Q
    if (kfErrEstimate < KF_MIN_ERR) kfErrEstimate = KF_MIN_ERR
    kfLastEstimate = estimate
    return estimate
}

// Small changes go straight through; a big one needs JUMP_COUNT readings in a row
function processStableValue(newValue: number): number {
    if (lastStableHeight == -1) {
        lastStableHeight = newValue
        return newValue
    }
    if (Math.abs(newValue - lastStableHeight) <= MAX_STABLE_MM) {
        jumpCounter = 0
        stabilityCounter += 1
        if (stabilityCounter >= STABLE_COUNT) {
            lastStableHeight = newValue
            stabilityCounter = 0
        }
        return lastStableHeight
    }
    stabilityCounter = 0
    if (jumpCounter > 0 && Math.abs(newValue - jumpValue) <= MAX_STABLE_MM) {
        jumpCounter += 1
    } else {
        jumpCounter = 1
    }
    jumpValue = newValue
    if (jumpCounter >= JUMP_COUNT) {
        lastStableHeight = newValue
        jumpCounter = 0
    }
    return lastStableHeight
}

function resetMeasurement() {
    kfErrEstimate = KF_ESTIMATE_ERR
    kfLastEstimate = 0
    lastStableHeight = -1
    stabilityCounter = 0
    jumpCounter = 0
    currentHeight = 0
    timeoutsInRow = 0
    noEchoShown = false
    recent = []
    seenCount = 0
}

function measureStep() {
    let wait = MEASURE_INTERVAL_MS - (control.millis() - lastMeasureTime)
    if (wait > 0) basic.pause(wait)
    lastMeasureTime = control.millis()
    let raw = measureHeight()
    lastMedian = median3(raw)
    let filtered = Math.round(kalmanUpdate(lastMedian))
    currentHeight = processStableValue(filtered)
    serial.writeValue("raw", raw)
    serial.writeValue("filtered", filtered)
    serial.writeValue("height", currentHeight)
}

// ---------------- Outputs ----------------
function lcdPad(s: string): string {
    while (s.length < 16) s += " "
    return s.substr(0, 16)
}

function lcdLines(line1: string, line2: string) {
    I2C_LCD1602.ShowString(lcdPad(line1), 0, 0)
    I2C_LCD1602.ShowString(lcdPad(line2), 0, 1)
}

function setLights(red: boolean, yellow: boolean, green: boolean) {
    UNBdevBLiXel.setPixel(RED_BLIXEL, UNBdevBLiXel.colour(red ? UNBdevBLiXelColour.Red : UNBdevBLiXelColour.Black))
    UNBdevBLiXel.setPixel(YELLOW_BLIXEL, UNBdevBLiXel.colour(yellow ? UNBdevBLiXelColour.Yellow : UNBdevBLiXelColour.Black))
    UNBdevBLiXel.setPixel(GREEN_BLIXEL, UNBdevBLiXel.colour(green ? UNBdevBLiXelColour.Green : UNBdevBLiXelColour.Black))
}

function closeGate() {
    pins.servoWritePin(GATE_SERVO, GATE_CLOSED_DEG)
}

function openGate() {
    pins.servoWritePin(GATE_SERVO, GATE_OPEN_DEG)
}

function toneAccept() {
    music.playTone(Note.C5, music.beat(BeatFraction.Eighth))
    music.playTone(Note.G5, music.beat(BeatFraction.Quarter))
}

function toneReject() {
    music.playTone(Note.C, music.beat(BeatFraction.Half))
}

function toneError() {
    music.playTone(Note.C5, music.beat(BeatFraction.Sixteenth))
    basic.pause(60)
    music.playTone(Note.C5, music.beat(BeatFraction.Sixteenth))
    basic.pause(60)
    music.playTone(Note.C5, music.beat(BeatFraction.Sixteenth))
}

// ---------------- Behaviour ----------------
function goReady() {
    state = S_READY
    emptyCount = 0
    setLights(false, false, false)
    closeGate()
    lcdLines("Ready", "Place object")
    basic.showIcon(IconNames.SmallDiamond)
}

// Measure the distance from the sensor to the empty floor
function calibrate() {
    setLights(false, false, false)
    closeGate()
    lcdLines("Initializing...", "Keep empty")
    basic.showString("C")
    basic.pause(500)
    if (SENSOR_HEIGHT_MM > 0) {
        sensorHeightMm = SENSOR_HEIGHT_MM
    } else {
        let values: number[] = []
        for (let i = 0; i < CAL_PINGS; i++) {
            let d = pingMm()
            if (d > 0) values.push(d)
            basic.pause(MEASURE_INTERVAL_MS)
        }
        let floor = values.length < CAL_MIN_ECHOES ? 0 : nearestCluster(values)
        if (floor == 0) {
            sensorHeightMm = 0
            lcdLines("System error", "Contact TA")
            basic.showString("E")
            toneError()
            return
        }
        sensorHeightMm = Math.round(floor)
    }
    resetMeasurement()
    goReady()
}

// Nearest distance that at least CLUSTER_MIN readings agree on (0 if none).
// Late echoes only ever read too far, so the nearest group is the true one.
function nearestCluster(values: number[]): number {
    values.sort((a, b) => a - b)
    for (let i = 0; i < values.length; i++) {
        let n = 0
        let total = 0
        for (let j = i; j < values.length && values[j] - values[i] <= CLUSTER_MM; j++) {
            n += 1
            total += values[j]
        }
        if (n >= CLUSTER_MIN) return total / n
    }
    return 0
}

function checkObject() {
    lcdLines("Checking...", "Hold still")
    setLights(false, true, false)
    let distances: number[] = []
    for (let i = 0; i < CHECK_PINGS; i++) {
        measureStep()
        if (lastPingMm > 0) distances.push(lastPingMm)
    }
    if (distances.length == 0) {
        checkFailed("Unable to check", "Try again")
        basic.showIcon(IconNames.Square)
        toneError()
        return
    }
    let distance = nearestCluster(distances)
    if (distance == 0) {
        checkFailed("Try again", "Hold item still")
        basic.showIcon(IconNames.Square)
        toneError()
        return
    }
    let height = sensorHeightMm - distance - HEIGHT_CORRECTION_MM
    if (height < 0) height = 0
    lastHeight = Math.round(height / 10)
    showVerdict()
}

function checkFailed(line1: string, line2: string) {
    state = S_CHECK_FAILED
    closeGate()
    setLights(true, false, false)
    lcdLines(line1, line2)
}

function showVerdict() {
    if (lastHeight <= HEIGHT_LIMIT_CM) {
        lcdLines("PASS", "")
        state = S_ACCEPTED
        setLights(false, false, true)
        openGate()
        toneAccept()
        basic.showIcon(IconNames.Yes)
    } else {
        lcdLines("FAIL", "")
        state = S_REJECTED
        setLights(true, false, false)
        closeGate()
        toneReject()
        basic.showIcon(IconNames.No)
    }
}

// B: check
input.onButtonPressed(Button.B, function () {
    checkRequested = true
})

// A: recalibrate
input.onButtonPressed(Button.A, function () {
    instructorRequested = true
})

// ---------------- Start ----------------
UNBdevBLiXel.setBrightness(20)
UNBdevBLiXel.setAll(UNBdevBLiXel.colour(UNBdevBLiXelColour.Black))
I2C_LCD1602.LcdInit(LCD_ADDR)
I2C_LCD1602.BacklightOn()
pins.setAudioPinEnabled(false)      // no tones on P0: they would trigger the sensor
pins.digitalWritePin(TRIG, 0)
calibrate()

basic.forever(function () {
    if (instructorRequested) {
        instructorRequested = false
        checkRequested = false
        if (state == S_READY || sensorHeightMm == 0) {
            calibrate()
        } else {
            toneError()         // object in the station: it would be measured as the floor
        }
        return
    }
    if (sensorHeightMm == 0) {
        checkRequested = false
        basic.pause(100)
        return
    }

    measureStep()

    if (timeoutsInRow >= NO_ECHO_LIMIT) {
        if (!noEchoShown) {
            noEchoShown = true
            closeGate()
            setLights(true, false, false)
            state = S_PRESENT
            emptyCount = 0
            lcdLines("System error", "Contact TA")
            basic.showIcon(IconNames.Square)
        }
        checkRequested = false
        return
    }
    if (noEchoShown) {
        noEchoShown = false
        if (state == S_PRESENT) lcdLines("Object detected", "Press B")
    }
    if (lastMedian >= PRESENT_MM) {
        seenCount += 1
    } else {
        seenCount = 0
    }
    let present = seenCount >= PRESENT_READINGS

    let wantCheck = checkRequested
    checkRequested = false

    if (state == S_READY) {
        if (present) {
            state = S_PRESENT
            emptyCount = 0
            setLights(false, false, false)
            lcdLines("Object detected", "Press B")
            basic.showIcon(IconNames.Square)
            if (wantCheck) checkObject()
        } else if (wantCheck) {
            toneError()
        }
    } else {
        if (present) {
            emptyCount = 0
            if (wantCheck) checkObject()
        } else {
            emptyCount += 1
            if (emptyCount >= EMPTY_LOOPS_TO_RESET) {
                goReady()
            } else if (wantCheck) {
                checkRequested = true   // object flickered out: keep the press
            }
        }
    }
})
