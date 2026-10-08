from models.activity_logs import ActivityLog


def create_activity_log(issue_id, action_type, performed_by_id, text, db):
    # The route commits the business change and activity entry together.
    log = ActivityLog(issue_id=issue_id, action_type=action_type,
                      performed_by_id=performed_by_id, metadata_=text)
    db.add(log)
    return log
