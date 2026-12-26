"""Compute a car manoeuvre that a viewer can trust: real steering geometry, checked against the drivable area.

Bicycle model on the rear axle. Units are metres and radians; yaw 0 points along +x.
Use as a library (see example_three_point_turn.py) and write the result with save().
"""
from __future__ import annotations

import json
import math

CAR = {"L": 2.5, "LEN": 3.9, "WID": 1.7, "OVF": 0.9, "MAXST": math.radians(36)}


def corners(x, y, yaw, car=CAR):
    rb, fr = -(car["LEN"] - car["L"] - car["OVF"]), car["L"] + car["OVF"]
    c, s = math.cos(yaw), math.sin(yaw)
    return [(x + a * c - b * s, y + a * s + b * c) for a in (rb, fr) for b in (-car["WID"] / 2, car["WID"] / 2)]


def _contains(poly, p):
    a, b, d, c = poly
    pts, sign = [a, b, c, d], None
    for i in range(4):
        (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % 4]
        cr = (x2 - x1) * (p[1] - y1) - (y2 - y1) * (p[0] - x1)
        if cr == 0:
            continue
        if sign is None:
            sign = cr > 0
        elif (cr > 0) != sign:
            return False
    return True


def inside_area(pt, areas, margin):
    return any(x0 + margin < pt[0] < x1 - margin and y0 + margin < pt[1] < y1 - margin for x0, x1, y0, y1 in areas)


def clear(state, layout, margin=0.3, car=CAR):
    """True when every corner is inside a drivable rectangle and no inner corner of the area pokes into the car."""
    cs = corners(*state, car=car)
    if not all(inside_area(c, layout["areas"], margin) for c in cs):
        return False
    return not any(_contains(cs, p) for p in layout.get("inner_corners", []))


def move(state, direction, steer, stop, dt=0.02, car=CAR, limit=5000, rate=None, wheel=0.0):
    """Drive from state; direction +1 forward, -1 reverse; steer in radians (+ is left); stop(x, y, yaw) ends it.

    rate: radians of road wheel per metre travelled, starting from the angle `wheel`; None turns the wheel instantly.
    A learner at a crawl reaches full lock in about 1 m (rate 0.65). The next chained move() starts with the wheel
    where this one left it: pass it wheel=angles[-1], angles being wheel_angles() given this move's own steer, rate and wheel.
    """
    x, y, yaw = state
    out = []
    angle = steer if rate is None else wheel
    for _ in range(limit):
        if rate is not None:
            angle += max(-rate * dt, min(rate * dt, steer - angle))
        x += direction * dt * math.cos(yaw)
        y += direction * dt * math.sin(yaw)
        yaw += direction * dt * math.tan(angle) / car["L"]
        out.append((x, y, yaw))
        if stop(x, y, yaw):
            break
    return out


def wheel_angles(seg, steer, rate, wheel=0.0, dt=0.02):
    """The wheel angle at each point of a move(); pass the steer, rate, wheel and dt that move() was given."""
    turned = [rate * dt * (i + 1) for i in range(len(seg))]
    return [wheel + max(-t, min(t, steer - wheel)) for t in turned]


def violations(moves, layout, margin=0.3, ignore=lambda s: False, car=CAR):
    return [(k, i) for k, seg in enumerate(moves) for i, st in enumerate(seg) if not ignore(st) and not clear(st, layout, margin, car)]


def save(path, moves, steers, layout, car=CAR):
    """moves: one list of (x, y, yaw) per numbered move; steers: per move, the wheel angle shown, or a list of one per point (wheel_angles)."""
    assert len(moves) == len(steers)
    assert all(len(st) == len(seg) for seg, st in zip(moves, steers) if isinstance(st, list))
    json.dump({"moves": moves, "steers": steers, "car": car, "layout": layout}, open(path, "w"))
