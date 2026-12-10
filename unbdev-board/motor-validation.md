# Motor tutorial API coverage and hardware notes

Lesson: [Control UNBdev.board motors](lessons/motor-control.md). The lesson uses
extension revision `v0.4.1`, which includes the motor API and simulator panel
reporting for driver state, direction, speed, and braking.

## API coverage

| API | Lesson concept | Behavior |
| --- | --- | --- |
| `enable` | Driver enabled/disabled | Enables or disables the integrated motor driver (`on start`, button handlers, and `on shake`). |
| `setSpeed` | Signed speed | Constrains the command to -100..100; negative runs backward, positive forward, and zero brakes. |
| `setBothSpeeds` | Same signed speed on both | Sends the same constrained speed to left and right channels. |
| `run` | Explicit direction and speed | Runs one channel with forward/backward direction and a 0..100 magnitude. |
| `runFor` | Timed single-channel run | Sets signed speed, waits, and brakes that channel. |
| `runBothFor` | Timed two-channel run | Sets both channels, waits, and brakes both. |
| `stop` | Brake one channel | Brakes the selected channel. |
| `stopAll` | Brake both channels | Brakes left and right channels. |

## Hardware setup notes

When running the tutorial on a physical UNBdev.board with motors attached:

- Use an approved external motor power supply (USB power alone is not a motor supply).
- Confirm board revision, controller firmware, motor ratings, and left/right wiring polarity before powering motors.
- Never change motor wiring while power is connected; disconnect power immediately if anything overheats or behaves unexpectedly.
