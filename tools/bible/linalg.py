"""linalg.py: the small amount of matrix algebra the GLM fits need, in plain Python.

Matrices are lists of rows (lists of floats). Sizes in this course are tiny (at most about
20 parameters), so clarity matters more than speed.
"""


def transpose(a):
    """Rows become columns."""
    return [list(col) for col in zip(*a)]


def matmul(a, b):
    """Matrix product a × b."""
    bt = transpose(b)
    return [[sum(x * y for x, y in zip(row, col)) for col in bt] for row in a]


def matvec(a, v):
    """Matrix a times vector v."""
    return [sum(x * y for x, y in zip(row, v)) for row in a]


def solve(a, b):
    """Solve a·x = b by Gaussian elimination with partial pivoting.

    Raises ValueError when a is singular (aliased columns in a design matrix)."""
    n = len(a)
    m = [list(map(float, row)) + [float(rhs)] for row, rhs in zip(a, b)]
    for col in range(n):
        pivot = max(range(col, n), key=lambda r: abs(m[r][col]))
        if abs(m[pivot][col]) < 1e-12:
            raise ValueError("singular matrix: columns are aliased")
        m[col], m[pivot] = m[pivot], m[col]
        for r in range(col + 1, n):
            f = m[r][col] / m[col][col]
            for c in range(col, n + 1):
                m[r][c] -= f * m[col][c]
    x = [0.0] * n
    for r in range(n - 1, -1, -1):
        x[r] = (m[r][n] - sum(m[r][c] * x[c] for c in range(r + 1, n))) / m[r][r]
    return x


def inverse(a):
    """Inverse of a square matrix, column by column."""
    n = len(a)
    cols = [solve(a, [1.0 if i == j else 0.0 for i in range(n)]) for j in range(n)]
    return transpose(cols)
