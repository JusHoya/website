---
title: 'The Space Economy Is a Sensor-Fusion Problem'
date: 2026-02-09
kind: essay
summary: 'Cheap launch was the last decade. Sustainment is this one. Servicing, refuelling, and on-orbit assembly all reduce to the same unglamorous question: does the relative navigation filter hold together when the lighting goes bad.'
topics: ['GN&C', 'Sensor fusion', 'Rendezvous & docking', 'Estimation', 'Space economy']
url: 'https://www.linkedin.com/in/MelvinAHoyerIII'
featured: true
provenance: published
---

Dollars per kilogram to low Earth orbit have fallen by orders of magnitude.
That was worth doing, and it is finished as an argument. Cheap access is the
ticket to the show, not the show. The tyranny of the rocket equation means a
genuinely self-sustaining fleet cannot keep treating spacecraft as disposable,
which makes the next decade about refuelling, repair, and assembly on orbit.

None of that is a propulsion problem. It is a guidance, navigation, and control
problem, and more specifically it is an estimation problem.

## What the work actually requires

Consider an autonomous propellant depot or a robotic servicer. It has to
execute precision rendezvous and proximity operations against a non-cooperative
target tumbling at a few degrees per second, in eclipse. It has to close the
loop on orbit, because light-time makes teleoperation from a control room a
non-starter during dynamic, critical phases. And it has to do this through
harsh lighting, glint, and sensor degradation, with no human safety driver.

Assembly adds a second class of difficulty. Fairings impose a hard limit —
there is only so much hardware you can fold into a nine-metre cylinder — so
large apertures and power-dense compute platforms have to be built in place.
Every module you dock moves the center of mass and changes the inertia tensor,
which means the control system has to identify its own plant on orbit, in real
time, without losing attitude authority in the interval. And the finished
structure is not a rigid body. It is a vibrating array of trusses and panels,
and a reaction control pulse fired to correct pointing can excite a structural
mode if the filters are not tuned to reject those frequencies.

## Where it actually breaks

The hardware is not the binding constraint. The filter architecture is.

You are transitioning from far-field angles-only navigation, which has genuine
observability limits, to near-field six-degree-of-freedom pose estimation,
while managing asynchronous measurement updates from sensors that fail in
uncorrelated ways. Optical cameras wash out in Earth albedo and blind on solar
glare. LiDAR gives excellent relative range and pose through point-cloud
registration, but it is power-hungry and its update rate tends to lag exactly
during terminal approach, when you need it most. The IMU propagates state at
high rate between updates and accumulates drift the entire time. A star tracker
bounds absolute inertial attitude but says nothing about the target.

The failure mode is specific and worth stating precisely. If the filter is
leaning on optical data for relative pose and the target eclipses the sun, the
measurement noise covariance has to adjust dynamically. If it does not, the
filter ingests bad data as though it were good, the state covariance balloons,
and the estimator diverges at the precise moment the thrusters need a firing
solution. And that is before plume impingement from your own reaction control
system starts perturbing the target's dynamics in the seconds before soft
capture.

Robust servicing needs tightly coupled non-linear filters that re-weight sensor
confidence from observed conditions and reject outliers rather than absorbing
them. That is the whole job. Everything else is packaging.

## Why it decides the economics

If every docking requires twenty engineers in a control room, the space economy
stays a boutique operation regardless of what launch costs. Infrastructure
scales when the loop closes on orbit and stays closed through the edge cases
that would make a pilot nervous.

Renders of spacecraft assembling themselves look excellent in a pitch deck.
They do not help anyone diagnose filter divergence.
