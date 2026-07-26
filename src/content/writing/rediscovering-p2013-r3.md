---
title: 'Trajectories to Re-Discover Main-Belt Comet P/2013 R3 After Its Breakup'
date: 2018-05-01
kind: whitepaper
summary: 'M.S. thesis, Auburn University. What it takes to plan a mission to a body that no longer exists as a single object: the mechanics of a rubble-pile disruption, an N-body propagator with controlled error, and a Lambert-based transfer design carried through delta-V and mass.'
topics: ['Astrodynamics', 'Mission design', 'Deep space']
featured: false
provenance: academic
---

P/2013 R3 was discovered on UT 2013 September 15 and announced twelve days
later. Its orbit is unambiguously main-belt: semi-major axis 3.033 AU,
eccentricity 0.273, inclination 0.90 degrees. Its appearance is unambiguously
cometary, a dusty coma and tail. That combination makes it an active asteroid,
and unlike most members of that class, R3 did not merely shed material. The
entire body came apart.

Later observation attributes the disruption to radiation-driven spin-up, the
YORP effect, acting on a parent body of roughly 400 metres until it separated
into thirteen distinct components over about five months, from October 2013
into February 2014, with the initiating event placed near August 2013. The
sequence was progressive rather than impulsive, and that distinction is what
makes the object worth revisiting: a slow rotational fission exposes
sub-surface material and leaves a fragment field whose geometry still encodes
the mechanics that produced it.

This thesis asks what it would take to go back and find it.

## Part one: the mechanics of the breakup

The physical argument follows an energy method. Total energy of the uniformly
rotating biaxial ellipsoid immediately before disruption — rotational kinetic
energy plus the self-potential of the ellipsoid — is set equal to the total
energy of the post-disruption configuration, which carries the dispersion
velocity of the separating components, their individual rotation, their mutual
gravitational attraction at a given separation, and their own self-potentials.
Conservation between those two states isolates the initial spin rate as a
closed-form function of dispersion velocity, component separation, bulk
density, and the axis ratio of the proto-body.

That result matters because initial spin rate maps to cohesive strength. Under
the Mohr-Coulomb yield criterion, the spin rate at which a rubble pile yields
depends on the cohesion the aggregate carries and on the gravitational
potential inside the ellipsoid, expressed through coefficients that are
improper integrals over the body's shape. Evaluating them requires elliptic
integrals, computed here in Carlson symmetric form rather than the Legendre
forms, for numerical stability. Working the chain end to end bounds the
cohesive strength the proto-body could have had and still come apart the way
observation says it did.

## Part two: the propagator

Planning a transfer to a fragment field requires propagating the field. The
thesis builds a Newtonian N-body simulation of the relevant solar-system
dynamics, and treats validation and error control as deliverables rather than
as an appendix. For systems beyond three bodies the interesting failure mode is
not the physics but the accumulation of integration error over long spans, and
a propagator not characterised against that cannot be trusted at the precision
a rendezvous requires.

## Part three: the mission

Trajectory design uses Lambert's problem, which determines the connecting conic
from two position vectors and a time of flight. Sweeping departure and arrival
epochs generates a family of candidate transfers. Each candidate is priced in
delta-V, converted through the rocket equation into propellant mass, and traded
against vehicle options to establish what instrument mass survives at arrival.

That trade is the point. Every interplanetary mission is a competition between
propellant and instruments for the same mass budget, and preliminary trajectory
design is where that competition is decided, long before any hardware exists.

## What the problem actually is

The novel difficulty is that the target is not a point. It is a distribution.
By the time a spacecraft arrives, the fragments have continued to disperse
under mutual gravitation, solar radiation pressure, and whatever residual
outgassing remains, and the arrival state has to be stated as an uncertainty
volume rather than an ephemeris. The navigation problem starts before launch,
in how precisely you can say where the thing you are chasing will be.
