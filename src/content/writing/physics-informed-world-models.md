---
title: 'What Grounding Actually Requires'
date: 2026-04-05
kind: essay
summary: 'A language model predicts tokens. It does not know physics. For AI to do engineering work, its outputs have to be bound to something capable of rejecting them, and the thing doing the rejecting has to be right.'
topics: ['AI systems', 'Autonomy', 'Systems engineering']
url: 'https://www.linkedin.com/in/MelvinAHoyerIII'
featured: false
provenance: published
---

Large language models are impressive and they are statistical. They predict
tokens. They do not understand physics, and treating fluent output as
engineering judgement is how you get a trajectory that violates conservation of
energy delivered in a confident tone.

If we want AI to reason about real systems, we need physics-informed world
models: ground truth in the loop, not probabilistic guessing. The architecture
has three layers, and each one binds the model to something it cannot argue
with.

## The environmental digital twin

You cannot engineer in a vacuum. A physics-informed model maps the geometric
and physical constraints of the actual system: mass, inertia, thermodynamics,
fluid behavior, and the couplings between them. Binding the model's outputs to
a deterministic physics engine converts hallucination from a probability into
an impossibility for a defined class of errors. A trajectory that does not
conserve energy does not leave the system, because something downstream refuses
to accept it.

The grounding is not a prompt. It is a rejection test.

## Embodied kinematic learning

We do not teach children gravity by handing them an encyclopedia. We let them
drop things. Placing agents in six-degree-of-freedom simulated environments
with realistic collision, friction, and gravity models lets them build an
intuition for kinematics through trial and error, before anything commands a
physical actuator or a thruster. The simulation is not a demonstration
environment. It is where the model earns the right to touch hardware.

## The organizational ontology

Physics does not stop at the machine boundary; it runs through logistics and
environment. Consider an orchestrator model fed the telemetry of an entire
manufacturing floor. It understands the couplings: if ambient temperature drops
four degrees and holds for seventy-two hours, thermal expansion tolerances on a
specific mill shift. The model flags the defect risk, adjusts the spindle feed
rate, and reschedules the production queue toward the parts that are less
temperature-sensitive. That is not language modeling with a plant attached. It
is a plant model with language as the interface.

## The part that gets skipped

Everything above assumes the physics engine is correct, and that assumption is
where these architectures usually fail quietly. A wrong twin is a hallucination
with better manners, and it is considerably harder to detect because it arrives
with units attached.

The discipline that makes grounding real is the same one that makes flight
software real. Every physical model in the loop carries a derivation, a stated
domain of validity, and golden-vector evidence before anything downstream is
permitted to trust it. If a model is used outside the regime where it was
validated, that is a defect regardless of how reasonable the output looks. If
nobody can point to the derivation, the model is a guess with a solver wrapped
around it.

We will not always need an AI that writes better email. Fairly soon we will
need one that can be told no by a physics engine, and one whose physics engine
has itself been proven.
