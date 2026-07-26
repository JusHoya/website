---
title: 'The Architecture of Interplanetary Infrastructure'
date: 2026-07-01
kind: whitepaper
summary: 'From federated swarms to decentralised economic protocols. The formal companion to the Interplanetary Highway thesis: the estimation architecture, the thermal budget, and a reference specification for how a vehicle and a Lagrange-point node settle a trajectory.'
topics: ['Space economy', 'Swarms', 'Orbital compute', 'Autonomy', 'Thermal']
featured: true
provenance: published
---

Where the Interplanetary Highway paper poses the questions, this one specifies
the machinery. It takes the same premise — that the future of human expansion
lies in the autonomous network connecting spacecraft rather than in the
spacecraft themselves — and works it down to state vectors, radiator area, and
a reference contract.

## The gap and its cost

The industry standard is a bespoke mission under continuous ground control.
That model scales to a handful of exquisite vehicles and stops there.
Round-the-clock ground control for a fleet in the thousands is economically
unsustainable, and deep-space latency measured in minutes to hours makes
real-time navigation and collision avoidance impossible, which caps active
vessel density far below what a transport economy requires. The difference
between managing a few spacecraft and orchestrating a fleet is not one of
degree.

## Federated swarm GN&C

Each node in the swarm operates as a peer, continuously sharing its state
vector and sensor data with its neighbours. This is not a broadcast. It is a
cryptographically secured exchange of high-fidelity LiDAR and star-tracker
measurements, fused across the swarm to produce a single navigation solution
that no individual node owns and no individual node can corrupt unilaterally.

The estimation consequence is the interesting one. A target vehicle with a
degraded receiver does not have to trust its own solution; several neighbours
ranging on it or tracking it optically resolve its position and velocity from
multiple geometries, and a covariance ellipsoid collapses far faster under
multi-perspective measurements than under a single onboard filter. The
corresponding hazard, which any implementation has to confront, is that
federated filters double-count correlated information if the fusion rule does
not track where each measurement came from. An optimistic covariance is worse
than a large one.

Manoeuvre planning inherits the same discipline. A resonant capture or gravity
assist is expressed as a target Tisserand parameter, a function of the planet's
semi-major axis and the semi-major axis, eccentricity, and inclination of the
post-assist orbit. The relation is a hard constraint. A proposed transfer that
does not satisfy it is not a bad plan; it is not a plan.

## Compute in a vacuum

Placing dense compute at a libration point means rejecting 30 to 100-plus
kilowatts per rack with no air to move. The architecture is three staged
transports. Direct-to-chip liquid cooling circulates dielectric fluid through
cold plates bonded to the processors, capturing heat at the source rather than
downstream of it. A two-phase loop-heat-pipe bus carries that load to the
structure's exterior using evaporation and condensation instead of pumps, which
removes a class of moving parts from a system nobody can service. Radiative
arrays then reject the heat according to the Stefan-Boltzmann law, where the
rejected power scales with emissivity, area, and the fourth power of radiator
temperature. One megawatt of rejection requires roughly 1,200 square metres of
radiator. Because that area only performs when it is pointed away from the sun
and toward deep space, the thermal system and the attitude control system are
the same system.

## The economic protocol

The ledger layer answers a question with no central authority behind it in deep
space: whose word establishes where a vehicle is. The proposal is
proof-of-position. Each vessel broadcasts a cryptographically signed,
time-stamped state vector; neighbouring nodes perform multilateration against
it; and when a super-majority agrees, the position is committed as a block. The
navigation record becomes a consensus artefact rather than a claim.

On top of that sits a trajectory settlement protocol. Contracting for a route
mints a claim to a four-dimensional constraint tube, a bounded volume of
space-time the vehicle is cleared to occupy. The reference contract in the
paper is deliberately small: a congestion fee that grows with the square of the
local vehicle count plus a term for the node's thermal load, a transit request
that posts a security deposit, and a settlement function that returns the
deposit on compliance and slashes it otherwise.

## Roadmap

Phase one, 2026 to 2035, places the first orbital compute nodes at Earth-Moon
L1 and demonstrates federated GN&C for autonomous lunar landing. Phase two,
2036 to 2050, builds the Mars transit corridor around solar-thermal compute at
Sun-Earth L1 and L2 with automated depots in cycler orbits. Phase three, 2051
to 2076, extends a permanent navigation-beacon network to the asteroid belt and
the Jovian systems.

## What the specification does not close

Two seams are worth naming rather than glossing. The settlement function is
authorised by a consensus oracle, which means the trustless system has a trust
anchor at exactly the point where money moves; that is a known pattern and it
should be argued for explicitly rather than assumed away. And the paper does
not demonstrate that a super-majority can be reached across light-minutes of
separation on a timescale shorter than the manoeuvre it is authorising. Until
someone shows the consensus latency budget closing against the guidance update
rate, the economic layer is a proposal and the navigation layer is the part
that carries the paper.
