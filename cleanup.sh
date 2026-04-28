#!/bin/bash
# Finds and terminates all resources outside ap-south-1

KEEP_REGION="ap-south-1"
REGIONS=$(aws ec2 describe-regions --query 'Regions[].RegionName' --output json | python3 -c "import sys,json; print(' '.join(json.load(sys.stdin)))")

echo "=== Scanning all regions (skipping $KEEP_REGION) ==="

for region in $REGIONS; do
  [ "$region" == "$KEEP_REGION" ] && continue
  echo ""
  echo "--- $region ---"

  # EC2 instances
  instances=$(aws ec2 describe-instances --region $region \
    --filters "Name=instance-state-name,Values=running,stopped,stopping,pending" \
    --query 'Reservations[].Instances[].InstanceId' --output json 2>/dev/null \
    | python3 -c "import sys,json; ids=json.load(sys.stdin); print(' '.join(ids))" 2>/dev/null)
  if [ -n "$instances" ]; then
    echo "[EC2] Terminating: $instances"
    aws ec2 terminate-instances --instance-ids $instances --region $region > /dev/null
  fi

  # DynamoDB tables
  while IFS= read -r table; do
    [ -z "$table" ] && continue
    echo "[DynamoDB] Deleting table: $table"
    aws dynamodb delete-table --table-name "$table" --region $region > /dev/null
  done < <(aws dynamodb list-tables --region $region \
    --query 'TableNames[]' --output json 2>/dev/null \
    | python3 -c "import sys,json; [print(x) for x in json.load(sys.stdin)]" 2>/dev/null)

  # CloudTrail trails
  while IFS= read -r trail; do
    [ -z "$trail" ] && continue
    echo "[CloudTrail] Deleting: $trail"
    aws cloudtrail stop-logging --name "$trail" --region $region 2>/dev/null
    aws cloudtrail delete-trail --name "$trail" --region $region 2>/dev/null
  done < <(aws cloudtrail describe-trails --region $region --include-shadow-trails false \
    --query 'trailList[].TrailARN' --output json 2>/dev/null \
    | python3 -c "import sys,json; [print(x) for x in json.load(sys.stdin)]" 2>/dev/null)

  # RDS instances
  while IFS= read -r db; do
    [ -z "$db" ] && continue
    echo "[RDS] Deleting: $db"
    aws rds delete-db-instance --db-instance-identifier "$db" \
      --skip-final-snapshot --region $region > /dev/null
  done < <(aws rds describe-db-instances --region $region \
    --query 'DBInstances[].DBInstanceIdentifier' --output json 2>/dev/null \
    | python3 -c "import sys,json; [print(x) for x in json.load(sys.stdin)]" 2>/dev/null)

  # Lambda functions
  while IFS= read -r fn; do
    [ -z "$fn" ] && continue
    echo "[Lambda] Deleting: $fn"
    aws lambda delete-function --function-name "$fn" --region $region 2>/dev/null
  done < <(aws lambda list-functions --region $region \
    --query 'Functions[].FunctionName' --output json 2>/dev/null \
    | python3 -c "import sys,json; [print(x) for x in json.load(sys.stdin)]" 2>/dev/null)

done

echo ""
echo "=== Done ==="
