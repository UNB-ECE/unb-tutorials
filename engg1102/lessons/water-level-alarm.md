# Water Level Alarm

### @explicitHints true

## Welcome @showdialog

In this activity, you will turn the UNB Development Board into a **water level alarm**, like the ones that warn about a flooded basement.

Your alarm will:

1. Read a **water sensor** and show how high the water is as a **bar graph**.
2. **Beep** once when the sensor gets wet.
3. Show an **umbrella** while the sensor stays wet.
4. Go back to the bar graph when the sensor dries.

| Part | Job |
|:---|:---|
| Water sensor | **Input**: how much of the sensor is under water |
| micro:bit screen | **Output**: the bar graph and the umbrella |
| Speaker (buzzer) | **Output**: the beep |

## Wire it up @showdialog

**Parts:** Development Board, water sensor, three jumper wires, a cup of water, paper towel.

The water sensor has three pins: **S** (signal), **+** and **-**. Connect them to the **screw terminals** (or the matching gold **gator-clip contacts** beside them), labelled **GND, P0, P1, P2, P8, 3.3V**:

| Water sensor pin | Board terminal | Pin in your code |
|:---|:---|:---|
| **S** | **P2** | **P2** |
| **+** | **3.3V** | |
| **-** | **GND** | |

**Stay safe:**
- **Switch the board off and unplug it** while you wire, and ask your instructor to check your circuit before you power it again.
- The water sensor does **not** go in a servo header. Power it from the **3.3V** terminal, not **+5V**: on 5 V its **S** wire can send more than 3.3 V into the pin and damage the micro:bit.
- Only dip the sensor up to the **line** printed on it. Keep water away from the board, and dry the sensor when you finish.

## How to use this tutorial @showdialog

- Blocks are grouped by colour into **drawers** in the toolbox. The water sensor blocks are in ``||UNBdevWaterSensor:UNBdev.board Water Sensor||``.
- Stuck? Click the **lightbulb** 💡 to see what your code should look like.
- Click **Next** when you finish a step.

## Step 1: Create the water sensor

Your program needs to know where the sensor is plugged in.

From ``||UNBdevWaterSensor:UNBdev.board Water Sensor||``, drag ``||UNBdevWaterSensor:set sensor to UNBdev.board water sensor on P2||`` into ``||basic:on start||``.

It makes a variable called **sensor**. Every other water sensor block uses it. Check that the dropdown says **P2**, the terminal the **S** wire is on.

#### ~ tutorialhint
The create block must be inside **on start**.

```blocks
let sensor = UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2)
```

## Step 2: Look at the raw reading

Before you build the alarm, look at the numbers the sensor gives.

1. From ``||basic:Basic||``, drag a ``||basic:forever||`` block onto the workspace.
2. Put ``||basic:show number||`` inside it.
3. From ``||UNBdevWaterSensor:UNBdev.board Water Sensor||``, drop ``||UNBdevWaterSensor:sensor water reading||`` onto the **0** in **show number**.

#### ~ tutorialhint
**water reading** goes inside **show number**, which goes inside **forever**.

```blocks
let sensor = UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2)
basic.forever(function () {
    basic.showNumber(sensor.reading())
})
```

## Step 3: Measure your sensor @showdialog

Download your program and test the real sensor. The simulator cannot dip a sensor in water.

1. Plug in the USB cable, switch the board **on**, and click **Download**.
2. With the sensor **dry**, write down the number on the screen. That is your **dry** number. It should be small, near **0**.
3. Dip the sensor into the cup **up to its line** and write down the number. That is your **wet** number. It is usually a few hundred.

Every sensor is a little different, so use **your** numbers in the next steps.

**The number stays near 0 in water?** Check that **S** is on **P2** and **+** is on **3.3V**.

## Step 4: Calibrate

**Calibrating** tells the program what dry and wet look like for **your** sensor.

From ``||UNBdevWaterSensor:UNBdev.board Water Sensor||``, drag ``||UNBdevWaterSensor:sensor calibrate dry 20 wet 600||`` into **on start**, under the create block. Change **20** to your **dry** number and **600** to your **wet** number.

#### ~ tutorialhint
Use your own numbers from Step 3. This hint uses 20 and 600.

```blocks
let sensor = UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2)
sensor.calibrate(20, 600)
basic.forever(function () {
    basic.showNumber(sensor.reading())
})
```

## Step 5: Show the level as a bar graph

Now **water level** turns the reading into a percentage: **0** when dry, **100** at the line.

1. Remove **show number** from **forever**.
2. From ``||led:Led||``, put ``||led:plot bar graph of 0 up to 0||`` inside **forever**.
3. Drop ``||UNBdevWaterSensor:sensor water level (%)||`` onto the first **0**, and type **100** in **up to**.
4. From ``||basic:Basic||``, add ``||basic:pause (ms) 100||`` under the bar graph.

#### ~ tutorialhint
The bar graph goes **up to 100** because the level is a percentage.

```blocks
let sensor = UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2)
sensor.calibrate(20, 600)
basic.forever(function () {
    led.plotBarGraph(sensor.level(), 100)
    basic.pause(100)
})
```

## Step 6: Set the wet threshold

The **threshold** is the reading where the sensor switches from **dry** to **wet**. Choose a number **halfway** between your dry and wet numbers.

**Example:** dry 20 and wet 600 gives (20 + 600) ÷ 2 = **310**.

From ``||UNBdevWaterSensor:UNBdev.board Water Sensor||``, drag ``||UNBdevWaterSensor:sensor set wet threshold to 300||`` into **on start**, under **calibrate**, and type your halfway number.

#### ~ tutorialhint
The threshold is a raw reading, like your dry and wet numbers, not a percentage.

```blocks
let sensor = UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2)
sensor.calibrate(20, 600)
sensor.setThreshold(310)
basic.forever(function () {
    led.plotBarGraph(sensor.level(), 100)
    basic.pause(100)
})
```

## Step 7: Beep when it gets wet

An alarm should make a sound **once** when water arrives, not beep forever.

1. From ``||UNBdevWaterSensor:UNBdev.board Water Sensor||``, drag ``||UNBdevWaterSensor:on sensor becomes wet||`` onto the workspace. Keep it **separate** from **on start** and **forever**.
2. From ``||music:Music||``, put ``||music:play tone High C for 1/8 beat||`` inside it.

The **on becomes wet** event runs **once** each time the sensor changes from dry to wet.

#### ~ tutorialhint
The event block sits on its own. Choose **wet** in its dropdown.

```blocks
let sensor = UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2)
sensor.calibrate(20, 600)
sensor.setThreshold(310)
sensor.onWaterState(UNBdevWaterSensor.WaterState.Wet, function () {
    music.playTone(523, music.beat(BeatFraction.Eighth))
})
basic.forever(function () {
    led.plotBarGraph(sensor.level(), 100)
    basic.pause(100)
})
```

## Step 8: Show an umbrella while it is wet

While the sensor is wet, the screen should show an **umbrella** instead of the bar graph.

1. From ``||logic:Logic||``, drag an ``||logic:if then else||`` block into **forever**, above the bar graph.
2. Drop ``||UNBdevWaterSensor:sensor is wet||`` onto its **true**.
3. Put ``||basic:show icon||`` with the **umbrella** in the **then** part.
4. Move ``||led:plot bar graph||`` into the **else** part. Leave **pause** at the bottom of **forever**.

#### ~ tutorialhint
**is wet** uses your threshold from Step 6.

```blocks
let sensor = UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2)
sensor.calibrate(20, 600)
sensor.setThreshold(310)
sensor.onWaterState(UNBdevWaterSensor.WaterState.Wet, function () {
    music.playTone(523, music.beat(BeatFraction.Eighth))
})
basic.forever(function () {
    if (sensor.isWet()) {
        basic.showIcon(IconNames.Umbrella)
    } else {
        led.plotBarGraph(sensor.level(), 100)
    }
    basic.pause(100)
})
```

## Step 9: Try it out @showdialog

Your water level alarm is finished! Download it and test it.

1. Click **Download**, with the board switched **on**.
2. **Dry:** the bar graph is empty or nearly empty.
3. Dip the sensor **slowly**. The bars rise.
4. When the reading passes your threshold, you hear **one beep** and see the **umbrella**.
5. Take the sensor out and **dry it** with the paper towel. The bar graph comes back.

**Not working?**
- **Beeps too early or too late?** Change the number in **set wet threshold**: raise it to wait for more water, lower it to react sooner.
- **Never goes back to the bar graph?** The sensor is still damp. Dry it properly.
- **Bars never reach the top?** Check your **wet** number in **calibrate**.
- **Warning triangle on a block?** Check that the create block is inside **on start**.
- **No sound?** The sound comes from the small speaker marked **Microbit Speaker**, next to the USB port. Check that it isn't covered.

## Step 10: Make One Change

Now that your alarm works, make **one change** to the system.

Choose one:

- Play a **melody** instead of one beep, so it sounds more like an alarm.
- Add an ``||UNBdevWaterSensor:on sensor becomes dry||`` event that plays a **different** sound when the water is gone.
- **Count** how many times the sensor got wet and show the total when you press **A+B**.
- Send the level to the **Data Viewer** with ``||serial:serial write value "water" = 0||`` and watch the graph as you dip the sensor.

Test your change on the UNB Development Board.

```ghost
let floods = 0
let sensor = UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2)
sensor.calibrate(20, 600)
sensor.setThreshold(300)
sensor.onWaterState(UNBdevWaterSensor.WaterState.Wet, function () {
})
sensor.onWaterState(UNBdevWaterSensor.WaterState.Dry, function () {
})
input.onButtonPressed(Button.AB, function () {
})
floods = 0
floods += 1
basic.showNumber(floods)
basic.showNumber(sensor.reading())
basic.clearScreen()
serial.writeValue("water", sensor.level())
music.playMelody("C D E F G A B C5 ", 120)
```

## Completion

🎉 Well done! You built a device with an **analog input** (the water sensor) and two **outputs**: sound and the screen. You **calibrated** a sensor with your own measurements, used a **threshold** to make a yes/no decision, and used an **event** to beep only once per change.

```package
unbdev-board=github:unb-ece/pxt-unbdev-board#v0.4.1
unbdev-rfid=github:unb-ece/pxt-unbdev-rfid#v0.1.0
unbdev-thermo=github:unb-ece/pxt-unbdev-thermo#v0.1.1
unbdev-water=github:unb-ece/pxt-unbdev-water#v0.1.0
```
