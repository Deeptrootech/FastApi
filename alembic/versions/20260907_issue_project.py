"""Link issues to projects without guessing ownership of legacy issues."""
from alembic import op
import sqlalchemy as sa

revision = "20260907_issue_project"
down_revision = "d61e94fe123e"
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table("issues") as batch:
        batch.add_column(sa.Column("project_id", sa.Integer, nullable=True))
        batch.create_foreign_key("fk_issues_project_id", "projects", ["project_id"], ["id"])
        batch.create_index("ix_issues_project_id", ["project_id"])


def downgrade():
    with op.batch_alter_table("issues") as batch:
        batch.drop_index("ix_issues_project_id")
        batch.drop_constraint("fk_issues_project_id", type_="foreignkey")
        batch.drop_column("project_id")
