---
title: 'The Tyranny of Drift'
date: 2026-02-09
kind: essay
summary: 'You cannot filter your way out of bad physics. A working guide to inertial sensor grades, what each one actually buys you, and why cold-atom interferometry is the first serious attempt to cure drift at the sensor instead of bounding it downstream.'
topics: ['Inertial navigation', 'GN&C', 'Quantum sensing', 'Deep space']
url: 'https://www.linkedin.com/in/MelvinAHoyerIII'
featured: true
provenance: published
---

Sensor fusion has become a way of not answering the question. Throw a Kalman
filter at it and it will be fine, the argument goes. It will not. If your gyro
has a bias instability of 1000 deg/hr, which is typical for smartphone-class
MEMS, no estimator on earth will tell you where you are thirty minutes after
your last external update. You will be lucky to know what continent you are on.

There is a real difference between knowing that you turned left and knowing
exactly where you are after three months submerged. That difference is the
grade of the sensor, and it is set by physics before any software runs.

## The grades

**Consumer MEMS.** Bias above 100 deg/hr. Fine for headset orientation and
image stabilization. Useless for navigation, because position error grows with
the square of elapsed time or worse.

**Tactical, high-end MEMS and fibre-optic gyros.** Bias in the 1 to 10 deg/hr
range. Good enough for a few minutes of GPS-denied flight, which is exactly
long enough to be dangerous if you assumed otherwise. Requires frequent
external updates from GPS, vision, or terrain to bound the error.

**Navigation grade, ring laser and hemispherical resonator gyros.** Bias better
than 0.01 deg/hr, roughly one nautical mile of position error per hour. This is
the working standard for commercial aircraft, submarines, and long-range
missiles. A navigation-grade gyro sitting still on a bench measures the
rotation of the earth.

**Strategic grade.** Bias better than 0.0001 deg/hr.

Before you specify anything, read the Allan variance plot and look at the angle
random walk. The datasheet headline number is not the number that governs your
error budget.

## Curing the disease instead of treating the symptom

Every grade above shares one property: the drift is real, and the estimator's
only job is to bound it with external fixes. That works in Earth orbit, where
fixes are cheap. It works badly on a six-month cruise, where the Deep Space
Network is a bandwidth-constrained crutch and the bias walks off before
arrival.

Cold-atom interferometry attacks the problem one layer down. Instead of photons
circulating in a loop, it uses matter waves. Atoms such as rubidium are cooled
to near absolute zero, released into freefall, and manipulated by laser pulses
that act as beam splitters for the atomic wavefunction. The resulting phase
shift is an inertial measurement tied directly to fundamental constants rather
than to the stability of a manufactured artefact. Bias stability lands orders
of magnitude below the best navigation-grade hemispherical resonator gyros,
which is the regime where a spacecraft could dead-reckon through the outer
solar system for years.

The trade space is brutal in the other direction. An HRG fits in your hand and
draws single-digit watts. A cold-atom sensor is an ultra-high vacuum chamber,
magnetic shielding, and a laser system that has to survive launch vibration and
then hold quantum coherence against thermal gradients and mechanical shock. On
size, weight, and power it is not close, and for now it belongs to flagship
science missions.

The physics is no longer the open question. NASA's Cold Atom Lab demonstrated
the technique in microgravity aboard the ISS, and programmes such as ESA's
CARIOQA are building the pathfinders that move it from experiment to navigation
sensor. Two follow-on capabilities are worth watching: a cold-atom unit can run
alongside a classical IMU and estimate its bias continuously rather than
replacing it, and once on station the same instrument works as a gravity
gradiometer, which turns a navigation sensor into a way of mapping the interior
of a moon by orbiting it.

If you are building a LEO bus, keep buying fibre-optic gyros. If you are
architecting deep-space infrastructure, the number to track is not today's
performance. It is the slope of the size, weight, and power curve.
