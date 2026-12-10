# UNBdev.board BLiXel light patterns

## Meet the five BLiXels @showdialog

BLiXels are the five colour lights integrated into UNBdev.board. You will make a pattern, move it, and display a value. Use a micro:bit V2-based integrated board and a data-capable USB cable. Ask your instructor to confirm the board revision, compatible controller firmware, and approved power setup before connecting it.

Keep brightness at 20% for this activity. Do not attach external LED strips, motors, or Click boards. Keep conductive objects away from the board; disconnect power and tell your instructor if it becomes hot. The simulator panel shows the colours and brightness your program requests; only your recorded board test verifies the physical BLiXels.

## Start dim and clear

Your workspace starts with ``||basic:on start||`` and ``||basic:forever||``. Put the setup blocks inside ``||basic:on start||`` (you can leave ``||basic:forever||`` empty or delete it).

In ``||basic:on start||``, add ``||UNBDev:set UNBdev.board BLiXel brightness to 20%||``, then ``||UNBDev:clear all UNBdev.board BLiXels||`` from ``||UNBDev:UNBdev.board||`` → **BLiXel**. Under them, add ``||basic:show number 0||`` from ``||basic:Basic||``. The micro:bit display is separate from the five BLiXels.

```blocks
UNBdevBLiXel.setBrightness(20)
UNBdevBLiXel.clear()
basic.showNumber(0)
```

## Choose a named colour

Open ``||input:Input||`` and drag ``||input:on button A pressed||`` onto the workspace, **separate** from ``||basic:on start||``. Inside ``||input:on button A pressed||``, put ``||UNBDev:set all UNBdev.board BLiXels to||`` and insert the named-colour block with **blue**. On the board, pressing A should make all five BLiXels blue. The nested colour block supplies a number to the setting block.

```blocks
UNBdevBLiXel.setBrightness(20)
UNBdevBLiXel.clear()
basic.showNumber(0)

input.onButtonPressed(Button.A, function () {
    UNBdevBLiXel.setAll(UNBdevBLiXel.colour(UNBdevBLiXelColour.Blue))
})
```

## Make an off button

Open ``||input:Input||`` and drag ``||input:on button B pressed||`` (change the dropdown from **A** to **B**) onto the workspace, **separate** from your other blocks. Inside ``||input:on button B pressed||``, put ``||UNBDev:clear all UNBdev.board BLiXels||``. Press B after A: all five should turn off. This gives you an easy off button between tests.

```blocks
UNBdevBLiXel.setBrightness(20)
UNBdevBLiXel.clear()
basic.showNumber(0)

input.onButtonPressed(Button.A, function () {
    UNBdevBLiXel.setAll(UNBdevBLiXel.colour(UNBdevBLiXelColour.Blue))
})

input.onButtonPressed(Button.B, function () {
    UNBdevBLiXel.clear()
})
```

## Build two colours

Open ``||input:Input||`` and drag ``||input:on button A+B pressed||`` (change the dropdown from **A** to **A+B**) onto the workspace, **separate** from your other blocks. Inside ``||input:on button A+B pressed||``, clear the lights with ``||UNBDev:clear all UNBdev.board BLiXels||``, then set BLiXel **1** to RGB **255, 0, 0** (red), and BLiXel **2** to HSL **120, 99, 50** (green). From ``||basic:Basic||``, add ``||basic:show number 1||`` and ``||basic:pause (ms) 2000||``. RGB mixes red/green/blue channels; HSL uses hue/saturation/luminosity. The dropdowns label pixels 1–5; code stores them as indices 0–4.

```blocks
UNBdevBLiXel.setBrightness(20)
UNBdevBLiXel.clear()
basic.showNumber(0)

input.onButtonPressed(Button.A, function () {
    UNBdevBLiXel.setAll(UNBdevBLiXel.colour(UNBdevBLiXelColour.Blue))
})

input.onButtonPressed(Button.B, function () {
    UNBdevBLiXel.clear()
})

input.onButtonPressed(Button.AB, function () {
    UNBdevBLiXel.clear()
    UNBdevBLiXel.setPixel(UNBdevBLiXelIndex.One, UNBdevBLiXel.rgb(255, 0, 0))
    UNBdevBLiXel.setPixel(UNBdevBLiXelIndex.Two, UNBdevBLiXel.hsl(120, 99, 50))
    basic.showNumber(1)
    basic.pause(2000)
})
```

## Shift the pattern

At the bottom of ``||input:on button A+B pressed||`` (right below ``||basic:pause (ms) 2000||``), add ``||UNBDev:shift UNBdev.board BLiXels by 3||``, ``||basic:show number 2||``, and ``||basic:pause (ms) 2000||``. The red and green move three positions toward larger pixel numbers: positions 4 and 5. Newly exposed positions turn off; colours pushed beyond position 5 are lost.

```blocks
UNBdevBLiXel.setBrightness(20)
UNBdevBLiXel.clear()
basic.showNumber(0)

input.onButtonPressed(Button.A, function () {
    UNBdevBLiXel.setAll(UNBdevBLiXel.colour(UNBdevBLiXelColour.Blue))
})

input.onButtonPressed(Button.B, function () {
    UNBdevBLiXel.clear()
})

input.onButtonPressed(Button.AB, function () {
    UNBdevBLiXel.clear()
    UNBdevBLiXel.setPixel(UNBdevBLiXelIndex.One, UNBdevBLiXel.rgb(255, 0, 0))
    UNBdevBLiXel.setPixel(UNBdevBLiXelIndex.Two, UNBdevBLiXel.hsl(120, 99, 50))
    basic.showNumber(1)
    basic.pause(2000)
    UNBdevBLiXel.shift(3)
    basic.showNumber(2)
    basic.pause(2000)
})
```

## Rotate with wrapping

At the bottom of ``||input:on button A+B pressed||`` (below the second ``||basic:pause (ms) 2000||``), add ``||UNBDev:rotate UNBdev.board BLiXels by 1||``, ``||basic:show number 3||``, and ``||basic:pause (ms) 2000||``. Red moves from position 4 to 5; green wraps from position 5 to 1. Unlike shift, rotate keeps colours that cross the end.

```blocks
UNBdevBLiXel.setBrightness(20)
UNBdevBLiXel.clear()
basic.showNumber(0)

input.onButtonPressed(Button.A, function () {
    UNBdevBLiXel.setAll(UNBdevBLiXel.colour(UNBdevBLiXelColour.Blue))
})

input.onButtonPressed(Button.B, function () {
    UNBdevBLiXel.clear()
})

input.onButtonPressed(Button.AB, function () {
    UNBdevBLiXel.clear()
    UNBdevBLiXel.setPixel(UNBdevBLiXelIndex.One, UNBdevBLiXel.rgb(255, 0, 0))
    UNBdevBLiXel.setPixel(UNBdevBLiXelIndex.Two, UNBdevBLiXel.hsl(120, 99, 50))
    basic.showNumber(1)
    basic.pause(2000)
    UNBdevBLiXel.shift(3)
    basic.showNumber(2)
    basic.pause(2000)
    UNBdevBLiXel.rotate(1)
    basic.showNumber(3)
    basic.pause(2000)
})
```

## Display a value

At the bottom of ``||input:on button A+B pressed||`` (below the third ``||basic:pause (ms) 2000||``), set all BLiXels to the named colour **green** with ``||UNBDev:set all UNBdev.board BLiXels to||``, then add ``||UNBDev:show UNBdev.board BLiXel bar graph of 50 with max 100||``, ``||basic:show number 4||``, and ``||basic:pause (ms) 2000||``. The default minimum is 0 (expand the block to see it). Half of five is 2.5, rounded to **three lit BLiXels**: positions 1–3. Positions 4–5 should be off. The graph uses the last colour selected by set-all.

```blocks
UNBdevBLiXel.setBrightness(20)
UNBdevBLiXel.clear()
basic.showNumber(0)

input.onButtonPressed(Button.A, function () {
    UNBdevBLiXel.setAll(UNBdevBLiXel.colour(UNBdevBLiXelColour.Blue))
})

input.onButtonPressed(Button.B, function () {
    UNBdevBLiXel.clear()
})

input.onButtonPressed(Button.AB, function () {
    UNBdevBLiXel.clear()
    UNBdevBLiXel.setPixel(UNBdevBLiXelIndex.One, UNBdevBLiXel.rgb(255, 0, 0))
    UNBdevBLiXel.setPixel(UNBdevBLiXelIndex.Two, UNBdevBLiXel.hsl(120, 99, 50))
    basic.showNumber(1)
    basic.pause(2000)
    UNBdevBLiXel.shift(3)
    basic.showNumber(2)
    basic.pause(2000)
    UNBdevBLiXel.rotate(1)
    basic.showNumber(3)
    basic.pause(2000)
    UNBdevBLiXel.setAll(UNBdevBLiXel.colour(UNBdevBLiXelColour.Green))
    UNBdevBLiXel.showBarGraph(50, 100, 0)
    basic.showNumber(4)
    basic.pause(2000)
})
```

## End with lights off

At the bottom of ``||input:on button A+B pressed||`` (below the last ``||basic:pause (ms) 2000||``), add ``||UNBDev:set all UNBdev.board BLiXels to||`` with the named colour **black**, then ``||basic:show number 0||``. This is the complete program. Press A+B once and wait for 0 before pressing another button, so the tests do not overlap.

```blocks
UNBdevBLiXel.setBrightness(20)
UNBdevBLiXel.clear()
basic.showNumber(0)

input.onButtonPressed(Button.A, function () {
    UNBdevBLiXel.setAll(UNBdevBLiXel.colour(UNBdevBLiXelColour.Blue))
})

input.onButtonPressed(Button.B, function () {
    UNBdevBLiXel.clear()
})

input.onButtonPressed(Button.AB, function () {
    UNBdevBLiXel.clear()
    UNBdevBLiXel.setPixel(UNBdevBLiXelIndex.One, UNBdevBLiXel.rgb(255, 0, 0))
    UNBdevBLiXel.setPixel(UNBdevBLiXelIndex.Two, UNBdevBLiXel.hsl(120, 99, 50))
    basic.showNumber(1)
    basic.pause(2000)
    UNBdevBLiXel.shift(3)
    basic.showNumber(2)
    basic.pause(2000)
    UNBdevBLiXel.rotate(1)
    basic.showNumber(3)
    basic.pause(2000)
    UNBdevBLiXel.setAll(UNBdevBLiXel.colour(UNBdevBLiXelColour.Green))
    UNBdevBLiXel.showBarGraph(50, 100, 0)
    basic.showNumber(4)
    basic.pause(2000)
    UNBdevBLiXel.setAll(UNBdevBLiXel.colour(UNBdevBLiXelColour.Black))
    basic.showNumber(0)
})
```

## Download and check @showdialog

Save your project, then download it to the integrated micro:bit using the editor's Download instructions. After restart, the micro:bit shows 0 and the five BLiXels should be off. Press A (five blue), then B (all off). Press A+B once: at 1 expect red at pixel 1 and green at 2; at 2 expect red at 4 and green at 5; at 3 expect green at 1 and red at 5; at 4 expect three green lights; at 0 expect all off. Record each actual result, board/controller firmware revision, and a photo or video. Ask your instructor to confirm the physical pixel order rather than assuming the drawing's orientation.

## Compare brightness and recover

With the lights off, go back to ``||basic:on start||`` and change ``||UNBDev:set UNBdev.board BLiXel brightness to||`` from **20% to 40%**, download again, and press A. The five blue lights should look brighter. Press B, restore **20%** in ``||basic:on start||``, and download once more. If a result differs, stop and record it. Check the cable, correct downloaded program, approved power, and controller firmware with your instructor. Wait until A+B finishes before pressing B; if needed disconnect power to stop immediately. Do not solve a failure by increasing brightness or rewiring a powered board.

## Finish and explain

Keep the completed project at 20% brightness. Explain why shift can lose a colour but rotate wraps it, why 50/100 lights three of five pixels, and how RGB, HSL, and named colours feed the same setting block. Compilation and the simulator panel check the program flow and the requested light pattern; only your recorded board test verifies the physical BLiXels. Click **Done** to keep your project.

```package
unbdev-board=github:UNB-ECE/pxt-unbdev-board#v0.4.1
```
