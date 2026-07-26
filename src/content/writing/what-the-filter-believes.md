---
title: 'What the Filter Believes'
date: 2026-05-05
kind: essay
summary: 'A star tracker forces the attitude solution onto a hard truth. Then the filter has to be tuned to distrust itself slightly, and that tuning has to be proven statistically rather than argued. A well-tuned EKF is deliberately underconfident.'
topics: ['Estimation', 'GN&C', 'Inertial navigation', 'Sensor fusion']
url: 'https://www.linkedin.com/in/MelvinAHoyerIII'
featured: true
provenance: published
---

Attitude determination is not guessing where you are pointing. It is forcing
the mathematics onto a single undeniable answer, and nothing supplies a harder
answer than a picture of the sky.

Gyros drift. Magnetometers get confused by the vehicle's own electromagnetic
interference. Earth sensors are a relic. If you need arcsecond accuracy, you
use stars, and a star tracker gets there in three steps.

**Capture and extract.** A baffle rejects stray light from the sun and from
Earth albedo, and the optical assembly exposes the detector. The software does
not count pixels; it extracts centroids to sub-pixel accuracy, and those
centroids define line-of-sight vectors in the sensor frame.

**Match the catalogue.** A pattern-recognition algorithm, usually a triangle or
pyramid method, compares the observed angular separations against an onboard
catalogue derived from Hipparcos or Tycho-2. It then solves Wahba's problem to
recover the unique quaternion mapping the inertial reference frame into the
sensor frame.

**Inject into the filter.** That absolute quaternion is not blindly trusted. It
is fused into the extended Kalman filter as a low-frequency absolute anchor,
aggressively zeroing out the high-frequency random walk and bias instability
accumulating in the IMU between updates. Without it, over a long enough
timeline, an inertial measurement unit is a random number generator with
excellent short-term manners.

## A well-tuned filter lies to you, and that is what you want

The goal of tuning is not minimum state error. It is honest confidence.

Take the trace of the covariance matrix and you have the filter's attitude
uncertainty, which is what it believes its own error to be. Compare that
against the actual error, truth against estimate, in simulation. The target is
narrow: reported uncertainty should equal or slightly exceed actual error.

Tune the process noise too low and the filter starts believing its own
propagation over incoming measurements, rejecting valid star matches as
outliers. Once an estimator stops listening to reality, divergence is
mathematically inevitable rather than merely likely.

Inject slightly more process noise, or inflate measurement noise deliberately,
and the filter stays conservative. It keeps leaning on measurements. The result
is bounded covariance, a filter that will not drop a good star match, and
on-orbit pointing performance quietly better than the telemetry advertises.

## Prove it, do not argue it

None of the above is a matter of engineering taste, and it should not be
settled in a review by whoever is most senior. Filter consistency is a
statistical property with a test.

Normalized estimation error squared weights the estimation error by the inverse
state covariance, testing whether the state error is consistent with the
claimed uncertainty. It needs truth, so it is simulation-only. Normalized
innovation squared weights the measurement residual by the inverse innovation
covariance and uses only measured quantities, so it can run in flight as a
health monitor.

Averaged across a Monte Carlo ensemble with reproducible seeds, each statistic
should sit near its degrees of freedom inside a chi-squared confidence band.
Running high means the filter is overconfident and the process or measurement
noise is too small. Running low means it is over-inflated. Either way the test
localizes the fault to a specific matrix instead of to a vague suspicion. The
stress protocol is worth running deliberately: mis-scale the process noise by a
factor of ten and confirm the statistics react the way theory says they should.
If they do not, your test harness is broken and everything it has told you so
far is unsupported.

A filter is accepted when those statistics stay in band across representative
scenarios, alongside RMS error, ninety-fifth-percentile error, and
three-sigma bound containment. Not when a single run produced a small number.

Stop tuning for zero error in Monte Carlo. Tune for bounded, conservative
covariance.
