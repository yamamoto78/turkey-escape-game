// Turkey Trot — input: keyboard and pointer. Jump is an edge (one press,
// one jump), duck is a hold. The game loop polls `state` each frame.
export function createInput(canvas, onAction) {
  const state = { jump: false, duck: false };
  let jumpQueued = false;

  function pressJump() {
    jumpQueued = true;
    onAction('jump');
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
      event.preventDefault();
      pressJump();
    } else if (event.code === 'ArrowDown' || event.code === 'KeyS') {
      event.preventDefault();
      state.duck = true;
    } else if (event.code === 'KeyR') {
      onAction('restart');
    } else if (event.code === 'KeyP') {
      onAction('pause');
    } else if (event.code === 'KeyM') {
      onAction('mute');
    } else if (event.code === 'Enter') {
      onAction('start');
    }
  }

  function onKeyUp(event) {
    if (event.code === 'ArrowDown' || event.code === 'KeyS') state.duck = false;
  }

  function onPointerDown(event) {
    event.preventDefault();
    pressJump();
  }

  function onPointerUp() {
    state.duck = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);

  return {
    /** The input for this frame; consumes the queued jump edge. */
    poll() {
      const jump = jumpQueued;
      jumpQueued = false;
      return { jump, duck: state.duck };
    },
    /** Hold-to-duck from a second finger / right side of the screen. */
    setDuck(value) {
      state.duck = value;
    },
  };
}
