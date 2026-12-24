export function stepProjectileRK4(state, dt, params) {
  const { g = 9.81, k = 0.02 } = params;
  // state = { x, y, vx, vy }
  // dvx/dt = -k * v * vx,  dvy/dt = -g - k * v * vy  (Quadratic aerodynamic drag)
  const deriv = (s) => {
    const v = Math.hypot(s.vx, s.vy);
    return {
      dx: s.vx,
      dy: s.vy,
      dvx: -k * v * s.vx,
      dvy: -g - k * v * s.vy,
    };
  };

  const add = (s, d, h) => ({
    x: s.x + d.dx * h,
    y: s.y + d.dy * h,
    vx: s.vx + d.dvx * h,
    vy: s.vy + d.dvy * h,
  });

  const k1 = deriv(state);
  const k2 = deriv(add(state, k1, dt * 0.5));
  const k3 = deriv(add(state, k2, dt * 0.5));
  const k4 = deriv(add(state, k3, dt));

  return {
    x: state.x + (dt / 6) * (k1.dx + 2 * k2.dx + 2 * k3.dx + k4.dx),
    y: state.y + (dt / 6) * (k1.dy + 2 * k2.dy + 2 * k3.dy + k4.dy),
    vx: state.vx + (dt / 6) * (k1.dvx + 2 * k2.dvx + 2 * k3.dvx + k4.dvx),
    vy: state.vy + (dt / 6) * (k1.dvy + 2 * k2.dvy + 2 * k3.dvy + k4.dvy),
  };
}

export function stepOscillatorRK4(state, dt, params) {
  const { m = 1.0, k = 16.0, b = 0.8 } = params;
  // dx/dt = v, dv/dt = -(k/m)*x - (b/m)*v
  const deriv = (s) => ({
    dx: s.v,
    dv: -(k / m) * s.x - (b / m) * s.v,
  });
  const add = (s, d, h) => ({
    x: s.x + d.dx * h,
    v: s.v + d.dv * h,
  });
  const k1 = deriv(state);
  const k2 = deriv(add(state, k1, dt * 0.5));
  const k3 = deriv(add(state, k2, dt * 0.5));
  const k4 = deriv(add(state, k3, dt));
  return {
    x: state.x + (dt / 6) * (k1.dx + 2 * k2.dx + 2 * k3.dx + k4.dx),
    v: state.v + (dt / 6) * (k1.dv + 2 * k2.dv + 2 * k3.dv + k4.dv),
  };
}
