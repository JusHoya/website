---
title: 'The End of Egocentric Navigation'
date: 2026-02-16
kind: essay
summary: 'Thousands of communications satellites are already on orbit and we treat them as routers. They are also a planetary-scale distributed sensor array, and the shift from single-vehicle control laws to consensus estimation is the interesting GN&C problem of the decade.'
topics: ['GN&C', 'Swarms', 'Estimation', 'Autonomy']
url: 'https://www.linkedin.com/in/MelvinAHoyerIII'
featured: false
provenance: published
---

Most spacecraft fly blind. They know their own attitude from a star tracker.
They know their own position from GPS or ground ranging. They have almost no
awareness of anything around them, so when the question is whether a vehicle is
about to hit something, the answer comes from ground-based radar on a loop
measured in hours. In a crowded low Earth orbit regime, that loop is too slow
to be a safety system. It is a reporting system.

Meanwhile we have put thousands of nodes into that same regime and called them
routers.

## A constellation is an instrument

A constellation of several thousand satellites is not only internet coverage.
Geometrically, it is a distributed phased array and an optical observatory
whose baseline is the size of the orbital shell. Three consequences follow, and
each one moves work away from the individual vehicle.

**Triangulation beats self-reported position.** A target spacecraft does not
have to trust its own degraded receiver. If five nearby nodes can range on it
or track it optically, they can solve its position and velocity from multiple
geometries, in real time, at a precision no single-vehicle solution reaches.

**Distributed filtering collapses covariance faster.** Instead of one extended
Kalman filter running on the target, a federated filter runs across the local
cluster. Multi-perspective measurements shrink the covariance ellipsoid much
more aggressively than repeated measurements from one vantage point, because
the new information is geometrically independent rather than merely additional.

**The network sees the threat first.** A debris object crosses the swarm's
field of regard before it reaches the vehicle it threatens. The avoidance
manoeuvre can originate in the mesh rather than in a ground station queue.

## What the engineering actually becomes

This is the transition from an autonomous but isolated vehicle to a traffic
grid that talks to itself. For a GN&C engineer it means the center of gravity
of the work moves from optimizing one vehicle's control law to designing
consensus algorithms, and those bring their own failure modes.

Two are worth naming now. The first is bandwidth: fifty satellites agreeing on
a single debris object's trajectory can saturate their crosslinks doing it, so
the fusion protocol has to be designed against a link budget rather than
assuming one. The second is subtler and more dangerous. Federated filters
double-count correlated information unless the fusion rule tracks the pedigree
of every measurement. A distributed estimator that has quietly counted the same
observation three times reports a tight covariance and a wrong position, which
is the worst combination available. Optimistic covariance is worse than large
covariance, because it is the state in which a system stops listening.

## The open question

None of this requires new hardware. The sensors are already up there and
already powered. What is missing is the interface: nobody has published the API
that lets a small satellite subscribe to precision navigation from the mesh.

We are not only building an internet backbone. We are accidentally building the
first active space traffic control system, and the people building it are
currently optimizing it for something else.
