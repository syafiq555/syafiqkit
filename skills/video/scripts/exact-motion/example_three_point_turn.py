"""Worked example: the Malaysian JPJ "tiga penjuru" (three-point turn) on its real T-shaped lane.

Forward along the lane past the side branch, reverse into the branch, then forward out the way you came in.
Run: python3 example_three_point_turn.py path.json   (prints violations; 0 means every corner stays 0.3 m clear)
"""
from __future__ import annotations

import math
import sys

from vehicle_path import CAR, move, save, violations

BAR = (-12.0, 10.5, 0.0, 5.0)        # lane: x0, x1, y0, y1 (open at x0, the entrance)
STEM = (0.0, 4.8, -6.0, 0.0)         # side branch: x0, x1, y0, y1
layout = {
    # drivable rectangles must overlap by more than twice the margin, or a corner crossing the join reads as outside both
    "areas": [(BAR[0] - 30, BAR[1], BAR[2], BAR[3]), (STEM[0], STEM[1], STEM[2], STEM[3] + 1.0)],
    "inner_corners": [(STEM[0], BAR[2]), (STEM[1], BAR[2])],
    "ground": [[BAR[0] - 6, BAR[1], BAR[2], BAR[3]], list(STEM)],
    "edges": [[BAR[0] - 6, BAR[3], BAR[1], BAR[3]], [BAR[0] - 6, BAR[2], STEM[0], BAR[2]], [STEM[1], BAR[2], BAR[1], BAR[2]],
              [BAR[1], BAR[2], BAR[1], BAR[3]], [STEM[0], STEM[2], STEM[0], BAR[2]], [STEM[1], STEM[2], STEM[1], BAR[2]],
              [STEM[0], STEM[2], STEM[1], STEM[2]]],
}
R = CAR["L"] / math.tan(CAR["MAXST"])
cy, sx = (BAR[2] + BAR[3]) / 2, (STEM[0] + STEM[1]) / 2

m1 = move((-14.0, cy, 0.0), 1, 0.0, lambda x, y, yaw: x >= sx + R)
m2 = move(m1[-1], -1, -CAR["MAXST"], lambda x, y, yaw: yaw >= math.pi / 2 - 0.005)
m2 += move(m2[-1], -1, 0.0, lambda x, y, yaw: y <= STEM[2] + 1.1)
m3 = move(m2[-1], 1, 0.0, lambda x, y, yaw: y >= cy - R)
m3 += move(m3[-1], 1, CAR["MAXST"], lambda x, y, yaw: yaw >= math.pi - 0.005)
m3 += move(m3[-1], 1, 0.0, lambda x, y, yaw: x <= -14.0)

bad = violations([m1, m2, m3], layout, ignore=lambda s: s[0] < BAR[0] + 2)
print("violations", len(bad))
save(sys.argv[1] if len(sys.argv) > 1 else "path.json", [m1, m2, m3], [0.0, -CAR["MAXST"], CAR["MAXST"]], layout)
