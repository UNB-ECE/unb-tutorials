# Control UNBdev.board motors

## Meet the UNBdev.board motors @showdialog

In this tutorial, you will build an interactive motor controller for the **UNBdev.board**'s two integrated motor channels (**left** and **right**).

You will use the micro:bit inputs to test every motor command:

- ``||basic:on start||`` — enable the motor driver and start with both motors stopped.
- ``||input:on button A pressed||`` — drive both channels forward with signed speed, then brake.
- ``||input:on button B pressed||`` — compare explicit direction control with a timed single-motor run.
- ``||input:on button A+B pressed||`` — run both motors together and perform an in-place turn.
- ``||input:on shake||`` — brake both motors and disable the motor driver.

**Where to find blocks:**

- Motor blocks are in ``||UNBDev:UNBdev.board||`` → **Motor**.
- Event blocks (such as ``||input:on button A pressed||`` and ``||input:on shake||``) are in ``||input:Input||``.
- ``||basic:on start||``, ``||basic:show number||``, ``||basic:show icon||``, and ``||basic:pause (ms)||`` are in ``||basic:Basic||``.

**Testing in the simulator:** Watch the UNBdev.board simulator panel beside the micro:bit. Each motor (**L** and **R**) displays a spinning wheel and direction arrow when running, a speed ring from 0–100%, a brake square when stopped, and a dimmed indicator when the motor driver is disabled.

## Step 1: Enable the motor driver on start

Your workspace starts with ``||basic:on start||`` and ``||basic:forever||``. For this step, put the setup blocks inside ``||basic:on start||`` (you can leave ``||basic:forever||`` empty or delete it).

1. From ``||UNBDev:UNBdev.board||`` → **Motor**, drag ``||UNBDev:motor driver enabled||`` into ``||basic:on start||``.
2. Under it, add ``||UNBDev:stop all motors||`` so both channels start braked.
3. From ``||basic:Basic||``, add ``||basic:show number 0||`` so the micro:bit screen confirms the board is ready.

``||basic:on start||`` runs once when the program starts. In the simulator panel, both **L** and **R** motor indicators light up as enabled and braked at **0%**.

```blocks
UNBdevMotor.enable(UNBdevMotor.State.Enabled)
UNBdevMotor.stopAll()
basic.showNumber(0)
```

## Step 2: Drive both channels with Button A

Now add a button input to drive both motor channels forward and then stop them.

1. Open ``||input:Input||`` and drag ``||input:on button A pressed||`` onto the workspace, **separate** from ``||basic:on start||``.
2. Inside ``||input:on button A pressed||``, add these blocks from ``||UNBDev:UNBdev.board||`` → **Motor** and ``||basic:Basic||``:
   - ``||UNBDev:motor driver enabled||`` (ensures the driver turns back on if you disabled it earlier)
   - ``||UNBDev:set left motor speed to 50 %||``
   - ``||UNBDev:set right motor speed to 50 %||`` (change the dropdown from **left** to **right**)
   - ``||basic:pause (ms) 1000||``
   - ``||UNBDev:stop all motors||``

Signed speed ranges from **-100 to 100**: positive values run forward, negative values run backward, and **0** brakes.

**Try it:** Press **A** in the simulator. Both **L** and **R** wheels spin forward at **50%** for 1 second, then brake.

```blocks
UNBdevMotor.enable(UNBdevMotor.State.Enabled)
UNBdevMotor.stopAll()
basic.showNumber(0)
input.onButtonPressed(Button.A, function () {
    UNBdevMotor.enable(UNBdevMotor.State.Enabled)
    UNBdevMotor.setSpeed(UNBdevMotor.Motor.Left, 50)
    UNBdevMotor.setSpeed(UNBdevMotor.Motor.Right, 50)
    basic.pause(1000)
    UNBdevMotor.stopAll()
})
```

## Step 3: Compare direction and timed runs with Button B

Next, compare an explicit direction block with a timed single-motor block.

1. Open ``||input:Input||`` and drag ``||input:on button B pressed||`` onto the workspace (change the dropdown from **A** to **B**). Keep it **separate** from your other blocks.
2. Inside ``||input:on button B pressed||``, add:
   - ``||UNBDev:motor driver enabled||``
   - ``||UNBDev:run left motor forward at 60 %||``
   - ``||basic:pause (ms) 1000||`` from ``||basic:Basic||``
   - ``||UNBDev:stop left motor||``
   - ``||UNBDev:run right motor at -60 % for 1000 ms||`` (change **left** to **right**, speed to **-60**, and duration to **1000**)

``||UNBDev:run left motor forward at 60 %||`` keeps running until ``||UNBDev:stop left motor||`` brakes that channel. By contrast, ``||UNBDev:run right motor at -60 % for 1000 ms||`` uses a negative signed speed to spin backward and automatically brakes after **1000 ms**.

**Try it:** Press **B** in the simulator. **L** spins forward at **60%** and stops, then **R** spins backward at **60%** and stops on its own.

```blocks
UNBdevMotor.enable(UNBdevMotor.State.Enabled)
UNBdevMotor.stopAll()
basic.showNumber(0)
input.onButtonPressed(Button.A, function () {
    UNBdevMotor.enable(UNBdevMotor.State.Enabled)
    UNBdevMotor.setSpeed(UNBdevMotor.Motor.Left, 50)
    UNBdevMotor.setSpeed(UNBdevMotor.Motor.Right, 50)
    basic.pause(1000)
    UNBdevMotor.stopAll()
})
input.onButtonPressed(Button.B, function () {
    UNBdevMotor.enable(UNBdevMotor.State.Enabled)
    UNBdevMotor.run(UNBdevMotor.Motor.Left, UNBdevMotor.Direction.Forward, 60)
    basic.pause(1000)
    UNBdevMotor.stop(UNBdevMotor.Motor.Left)
    UNBdevMotor.runFor(UNBdevMotor.Motor.Right, -60, 1000)
})
```

## Step 4: Control both motors together with Button A+B

Instead of setting left and right separately, you can command both channels with one block.

1. Open ``||input:Input||`` and drag ``||input:on button A+B pressed||`` onto the workspace (change the dropdown from **A** to **A+B**). Keep it **separate** from your other blocks.
2. Inside ``||input:on button A+B pressed||``, add:
   - ``||UNBDev:motor driver enabled||``
   - ``||UNBDev:set both motor speeds to 40 %||``
   - ``||basic:pause (ms) 1000||`` from ``||basic:Basic||``
   - ``||UNBDev:run both motors at -40 % for 1000 ms||``

``||UNBDev:set both motor speeds to 40 %||`` holds both channels at **40%** until another block changes them. ``||UNBDev:run both motors at -40 % for 1000 ms||`` reverses both channels for **1000 ms** and automatically calls ``||UNBDev:stop all motors||`` when done.

**Try it:** Press **A+B** in the simulator. Both wheels spin forward at **40%** for 1 second, then spin backward at **40%** for 1 second and brake.

```blocks
UNBdevMotor.enable(UNBdevMotor.State.Enabled)
UNBdevMotor.stopAll()
basic.showNumber(0)
input.onButtonPressed(Button.A, function () {
    UNBdevMotor.enable(UNBdevMotor.State.Enabled)
    UNBdevMotor.setSpeed(UNBdevMotor.Motor.Left, 50)
    UNBdevMotor.setSpeed(UNBdevMotor.Motor.Right, 50)
    basic.pause(1000)
    UNBdevMotor.stopAll()
})
input.onButtonPressed(Button.B, function () {
    UNBdevMotor.enable(UNBdevMotor.State.Enabled)
    UNBdevMotor.run(UNBdevMotor.Motor.Left, UNBdevMotor.Direction.Forward, 60)
    basic.pause(1000)
    UNBdevMotor.stop(UNBdevMotor.Motor.Left)
    UNBdevMotor.runFor(UNBdevMotor.Motor.Right, -60, 1000)
})
input.onButtonPressed(Button.AB, function () {
    UNBdevMotor.enable(UNBdevMotor.State.Enabled)
    UNBdevMotor.setBothSpeeds(40)
    basic.pause(1000)
    UNBdevMotor.runBothFor(-40, 1000)
})
```

## Step 5: Add an in-place turn to Button A+B

Giving the left and right motors opposite signs spins them in opposite directions to turn in place.

At the bottom of ``||input:on button A+B pressed||`` — right below ``||UNBDev:run both motors at -40 % for 1000 ms||`` — add:

1. ``||UNBDev:set left motor speed to -30 %||``
2. ``||UNBDev:set right motor speed to 30 %||``
3. ``||basic:pause (ms) 1000||`` from ``||basic:Basic||``
4. ``||UNBDev:stop all motors||``

**Try it:** Press **A+B** in the simulator. After moving forward and backward, **L** spins backward while **R** spins forward at **30%** for 1 second, then both brake.

```blocks
UNBdevMotor.enable(UNBdevMotor.State.Enabled)
UNBdevMotor.stopAll()
basic.showNumber(0)
input.onButtonPressed(Button.A, function () {
    UNBdevMotor.enable(UNBdevMotor.State.Enabled)
    UNBdevMotor.setSpeed(UNBdevMotor.Motor.Left, 50)
    UNBdevMotor.setSpeed(UNBdevMotor.Motor.Right, 50)
    basic.pause(1000)
    UNBdevMotor.stopAll()
})
input.onButtonPressed(Button.B, function () {
    UNBdevMotor.enable(UNBdevMotor.State.Enabled)
    UNBdevMotor.run(UNBdevMotor.Motor.Left, UNBdevMotor.Direction.Forward, 60)
    basic.pause(1000)
    UNBdevMotor.stop(UNBdevMotor.Motor.Left)
    UNBdevMotor.runFor(UNBdevMotor.Motor.Right, -60, 1000)
})
input.onButtonPressed(Button.AB, function () {
    UNBdevMotor.enable(UNBdevMotor.State.Enabled)
    UNBdevMotor.setBothSpeeds(40)
    basic.pause(1000)
    UNBdevMotor.runBothFor(-40, 1000)
    UNBdevMotor.setSpeed(UNBdevMotor.Motor.Left, -30)
    UNBdevMotor.setSpeed(UNBdevMotor.Motor.Right, 30)
    basic.pause(1000)
    UNBdevMotor.stopAll()
})
```

## Step 6: Brake and disable the motor driver on shake

Braking the motors and disabling the motor driver are two separate actions. Let's wire them to the **shake** input.

1. Open ``||input:Input||`` and drag ``||input:on shake||`` onto the workspace, **separate** from your button blocks.
2. Inside ``||input:on shake||``, add:
   - ``||UNBDev:stop all motors||``
   - ``||UNBDev:motor driver disabled||`` (change **enabled** to **disabled**)
   - ``||basic:show icon||`` from ``||basic:Basic||`` and pick the **X** icon

``||UNBDev:stop all motors||`` brakes both channels while keeping the driver active. ``||UNBDev:motor driver disabled||`` turns the driver off completely.

**Try it:** Click **SHAKE** on the micro:bit simulator. Both motors brake, the **L** and **R** motor indicators dim to show the driver is disabled, and the screen shows **X**. Pressing **A**, **B**, or **A+B** re-enables the driver.

```blocks
UNBdevMotor.enable(UNBdevMotor.State.Enabled)
UNBdevMotor.stopAll()
basic.showNumber(0)
input.onButtonPressed(Button.A, function () {
    UNBdevMotor.enable(UNBdevMotor.State.Enabled)
    UNBdevMotor.setSpeed(UNBdevMotor.Motor.Left, 50)
    UNBdevMotor.setSpeed(UNBdevMotor.Motor.Right, 50)
    basic.pause(1000)
    UNBdevMotor.stopAll()
})
input.onButtonPressed(Button.B, function () {
    UNBdevMotor.enable(UNBdevMotor.State.Enabled)
    UNBdevMotor.run(UNBdevMotor.Motor.Left, UNBdevMotor.Direction.Forward, 60)
    basic.pause(1000)
    UNBdevMotor.stop(UNBdevMotor.Motor.Left)
    UNBdevMotor.runFor(UNBdevMotor.Motor.Right, -60, 1000)
})
input.onButtonPressed(Button.AB, function () {
    UNBdevMotor.enable(UNBdevMotor.State.Enabled)
    UNBdevMotor.setBothSpeeds(40)
    basic.pause(1000)
    UNBdevMotor.runBothFor(-40, 1000)
    UNBdevMotor.setSpeed(UNBdevMotor.Motor.Left, -30)
    UNBdevMotor.setSpeed(UNBdevMotor.Motor.Right, 30)
    basic.pause(1000)
    UNBdevMotor.stopAll()
})
input.onGesture(Gesture.Shake, function () {
    UNBdevMotor.stopAll()
    UNBdevMotor.enable(UNBdevMotor.State.Disabled)
    basic.showIcon(IconNames.No)
})
```

## Test and review @showdialog

Test all four inputs in the simulator (and when ready, download to your UNBdev.board with an approved external motor power supply):

- **On start:** driver enabled, both motors braked, screen shows **0**.
- **Button A:** both motors forward at **50%** for 1 s, then brake.
- **Button B:** left forward at **60%** for 1 s and brake, then right backward at **60%** for 1 s and brake.
- **Button A+B:** both forward at **40%**, both backward at **40%**, in-place turn (left **-30%**, right **30%**), then brake.
- **Shake:** brake both motors, disable the driver, and show **X**.

**Check your understanding:**

- What do positive, negative, and zero signed speeds do?
- How does ``||UNBDev:run both motors at -40 % for 1000 ms||`` differ from ``||UNBDev:set both motor speeds to 40 %||``?
- How does ``||UNBDev:stop all motors||`` differ from ``||UNBDev:motor driver disabled||``?

Click **Done** to keep your project.

```package
unbdev-board=github:UNB-ECE/pxt-unbdev-board#v0.4.1
```
