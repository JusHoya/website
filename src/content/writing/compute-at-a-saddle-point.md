---
title: 'Compute at a Saddle Point'
date: 2026-02-16
kind: essay
summary: 'Orbital data centers are usually pitched as a thermal story. The heat sink is the easy part. L1 and L2 are unstable equilibria, and the layer nobody has staffed is the station-keeping stack for a constellation of server racks.'
topics: ['Orbital compute', 'Astrodynamics', 'Space economy', 'GN&C', 'Thermal']
url: 'https://www.linkedin.com/in/MelvinAHoyerIII'
featured: true
provenance: published
---

Everyone is talking about nuclear data centers. The more interesting question
is orbital ones, at the Earth-Sun libration points, and the case for them is
seductive on first reading. Deep space sits at about 2.7 K, and a simple
sunshield gets an effective sink temperature into the tens of kelvin.
Illumination at L1 or L2 is continuous, so there is no day-night cycle and no
battery mass to carry it. There is no air, so no humidity, no corrosion, and no
drag.

We are approaching the thermodynamic limit of computing on the ground, and
electricity demand for AI workloads is growing faster than the terrestrial grid
will absorb quietly. Moving compute off the planet is not science fiction; at
some point it is arithmetic. But the bottleneck is not the rockets and it is
not the chips.

## L1 and L2 are not parking spaces

They are saddle points in the potential field. You do not park at a saddle
point; you balance on one. Holding a halo or Lissajous trajectory requires
continuous active control, and while the delta-V budget is modest — on the
order of 50 m/s per year — the precision requirement is not. Drift a few
kilometres without correcting and a multi-billion-dollar asset departs on a
heliocentric trajectory it will not come back from.

L2 is also no longer empty. JWST, Gaia, and Euclid are already there. A server
constellation is not one spacecraft, it is a swarm, and the useful volume is
constrained if you want to stay where power and communications both work.
Relative velocities in that regime are low, which helps, but nobody is going to
fly a thousand racks by hand from a console. This needs autonomous, distributed
station-keeping in a dynamically unstable regime, a category of algorithm the
industry has flown a handful of times and never at that multiplicity.

## Thermal and attitude are the same system

The heat rejection story is where these concepts usually begin, and it is
genuinely hard: with no convection available, everything leaves by radiation,
so radiator area scales against the fourth power of radiator temperature and
gets large quickly. What tends to be left out is that a radiator only performs
when it is edge-on to the sun and sees deep space. Hold the wrong attitude and
your thermal design silently becomes a heater. Pointing accuracy is a thermal
requirement, which means the control system is inside the power budget, not
adjacent to it.

## Latency decides the workload

L2 is roughly 1.5 million kilometres out, which is about five seconds round
trip at the speed of light. That number, not the thermal budget, defines the
product. Nothing interactive belongs there — no high-frequency trading, no
cloud gaming, no low-latency inference. What does belong there is training and
cold storage: run the long job where energy and cooling are effectively free,
then send the weights home.

## The supply chain has nine layers and one gap

Public mappings of the orbital compute sector break it into roughly nine
layers: operators and developers, launch, spacecraft platforms,
radiation-tolerant computing hardware, power generation, thermal management,
optical communications, ground infrastructure, and the cloud operating system
on top. The companies that win this market will not be the ones attempting to
vertically integrate all nine. They will be the orchestrators who plug into
established platforms, because the hard layers already have incumbents with
decades of flight heritage in high-power modular buses, space-grade
photovoltaics, and thermal integration for dense avionics.

Count the layers again and notice which one has no incumbent. Nobody is selling
an autonomous formation-flying and station-keeping stack for large
constellations in unstable gravitational regimes. That is the layer this whole
market is standing on, and it is the one still looking for engineers.
