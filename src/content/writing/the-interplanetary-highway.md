---
title: 'The Interplanetary Highway'
date: 2026-07-01
kind: whitepaper
summary: 'A fifty-year infrastructure thesis. The constraint on moving people across the solar system is not thrust; it is fleet autonomy. The proposed answer is a network: Lagrange-point compute, federated swarm navigation, and a settlement protocol that prices trajectories.'
topics: ['Space economy', 'Autonomy', 'Astrodynamics', 'Orbital compute', 'Thermal']
featured: true
provenance: published
---

For a century, aerospace has been very good at building magnificent solitary
machines. Each one is point-to-point, centrally controlled, and individually
managed by a room full of people. That paradigm produced the 747 and the James
Webb Space Telescope, and it cannot produce a multi-planetary economy. The
argument of this paper is that the next fifty years of expansion depend less on
better spacecraft than on the network that connects them.

## The constraint is latency, not thrust

Earth-to-Mars one-way light time runs to roughly twenty minutes. A control loop
that long cannot fly a city-sized transport, and it certainly cannot fly a
fleet of thousands. Staffing continuous ground control for that many vehicles
is unaffordable, and the delay caps how densely they can safely operate. Every
scaling argument for interplanetary transport eventually collides with this,
and no amount of propulsion progress moves it.

The proposed shift is from command-and-control to intent-based navigation. A
vehicle stops receiving a route and starts declaring a physical intent that the
surrounding infrastructure either accommodates or refuses.

## Four pillars

**Federated swarm GN&C.** Rather than each ship navigating alone, a fleet
shares LiDAR and star-tracker measurements across its neighbours and negotiates
fuel-optimal trajectories across the whole formation. The result is a
self-correcting corridor rather than a set of independently planned transfers.
The engineering work moves from a single vehicle's control law to consensus
algorithms that hold across a distributed set of estimators.

**Lagrange-point compute.** Nuclear or solar-thermal powered nodes at stable
L-points act as the network's intelligence layer, carrying the trajectory
optimization and life-support simulation that would otherwise have to fly on
every ship. Sited at Earth-Moon L1, such a node turns the 1.3-second Earth-Moon
light lag into local milliseconds for a lander in terminal descent. The mass
argument is as strong as the latency argument: compute you do not have to carry
is propellant you do not have to burn.

**Thermal management as the gating physics.** A vacuum removes convection, so a
data center in space is a thermos. Rejecting the 30 to 100-plus kilowatts per
rack that dense AI compute demands requires three active stages:
direct-to-chip liquid cooling that captures heat where it is generated,
two-phase loop heat pipes to move the load to the structure's exterior without
heavy pumps, and radiative arrays sized by the Stefan-Boltzmann law, where
rejected power scales with area and the fourth power of temperature. Rejecting
one megawatt takes on the order of 1,200 square metres of radiator, held
edge-on to the sun behind multi-layer insulation so it sees only deep space.
That orientation requirement couples the thermal design directly to the
attitude control system, which is the part most concept studies skip.

**A settlement protocol for trajectories.** Rather than a central authority
issuing flight plans, transit slots become time-locked claims on a shared
ledger. A ship broadcasts a zero-knowledge proof of its physical intent — the
deflection and periapsis it needs, not its cargo or its engine specifications —
and the L-node searches the current traffic state for conflicts before
returning a four-dimensional constraint tube the ship is cleared to fly. The
ship stakes a deposit; staying inside the tube returns it, and deviating slashes
it, with the penalty funding the correction manoeuvres of neighbouring traffic.
Before any of that executes, the contract checks the requested assist against
the Tisserand relation. A trade that the physics does not permit never reaches
settlement.

## The roadmap

Phase one, 2026 to 2035, is cislunar: the first orbital compute nodes at
Earth-Moon L1, a laser mesh between low Earth orbit and L1, and satellites
correcting their own orbits without ground commands. Phase two, 2036 to 2050,
extends the corridor to Mars with high-power waystations at Sun-Earth L1 and L2
and autonomous depots in cycler orbits that reposition against predicted fleet
demand. Phase three, 2051 to 2076, reaches the asteroid belt and the Jovian
moons, with a permanent beacon network anchored at Lagrange points and resource
processing that calls for transport rather than waiting to be scheduled.

## Where this is weak

This is a thesis, not a program plan, and it is worth being explicit about
which parts carry weight. The GN&C argument is the defensible core: latency
genuinely does cap fleet density, distributed estimation genuinely does collapse
covariance faster than a single onboard filter, and station-keeping at an
unstable libration point genuinely is the hard part of putting infrastructure
there. The thermal numbers are first-order sizing, correct in scale and not in
detail.

The economic protocol is the speculative layer. A consensus mechanism that
takes minutes to reach agreement across light-minutes of separation is not
obviously compatible with a manoeuvre that must commit in seconds, and the
paper does not close that gap. If the crosslink budget or the consensus latency
fails to close, the federated layer degrades gracefully into a relay network,
which is still useful and much less interesting. That is the falsification test
worth running first.
