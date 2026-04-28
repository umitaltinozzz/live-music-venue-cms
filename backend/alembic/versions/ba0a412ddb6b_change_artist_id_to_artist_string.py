from alembic import op
import sqlalchemy as sa

revision = 'ba0a412ddb6b'
down_revision = None
branch_labels = None
depends_on = None

def upgrade():
    with op.batch_alter_table("events") as batch_op:
        batch_op.drop_column("artist_id")
        batch_op.add_column(sa.Column("artist", sa.String(length=255), nullable=True))

def downgrade():
    with op.batch_alter_table("events") as batch_op:
        batch_op.drop_column("artist")
        batch_op.add_column(sa.Column("artist_id", sa.Integer(), nullable=True))

