"""Reconstructed baseline for the existing database (original revisions were removed).

The live database already carries this revision ID. Fresh databases use this
snapshot; existing databases skip it and apply only later migrations.
"""
from alembic import op
import sqlalchemy as sa

revision = "d61e94fe123e"
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    op.create_table("users",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("email", sa.String(100), nullable=False),
        sa.Column("hashed_password", sa.String(100), nullable=False),
        sa.Column("user_role", sa.String(8), nullable=False))
    op.create_table("projects",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("description", sa.String(100)),
        sa.Column("created_by_id", sa.Integer, sa.ForeignKey("users.id")))
    op.create_table("project_members",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("user_id", sa.Integer, sa.ForeignKey("users.id")),
        sa.Column("project_id", sa.Integer, sa.ForeignKey("projects.id")),
        sa.Column("role", sa.String(9)),
        sa.UniqueConstraint("user_id", "project_id", name="unique_user_project"))
    op.create_table("issues",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("title", sa.String(100), nullable=False),
        sa.Column("description", sa.String(100)),
        sa.Column("priority", sa.String(6), nullable=False),
        sa.Column("status", sa.String(11), nullable=False),
        sa.Column("is_deleted", sa.Boolean),
        sa.Column("assigned_to_id", sa.Integer, sa.ForeignKey("users.id")))
    op.create_table("comments",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("issue_id", sa.Integer, sa.ForeignKey("issues.id")),
        sa.Column("user_id", sa.Integer, sa.ForeignKey("users.id")),
        sa.Column("text", sa.String(100), nullable=False))
    op.create_table("activity_logs",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("issue_id", sa.Integer, sa.ForeignKey("issues.id")),
        sa.Column("action_type", sa.String(100), nullable=False),
        sa.Column("performed_by_id", sa.Integer, sa.ForeignKey("users.id")),
        sa.Column("metadata_", sa.String(200)),
        sa.Column("timestamp", sa.DateTime, nullable=False))


def downgrade():
    for table in ("activity_logs", "comments", "issues", "project_members", "projects", "users"):
        op.drop_table(table)
