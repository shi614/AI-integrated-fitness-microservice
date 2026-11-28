import React, { useEffect, useState } from 'react';
import { Box, Card, CardContent, Divider, Typography } from '@mui/material';
import { getActivityDetail } from '../services/api';
import { useParams } from 'react-router';

const ActivityDetail = () => {

  const { id } = useParams();
  const [activity, setActivity] = useState(null);
  const [recommendation, setRecommendation] = useState(null);

  useEffect(() => {
    const fetchActivityDetail = async () => {
      try {
        const response = await getActivityDetail(id);

        console.log("Activity Detail Response:", response.data);

        setActivity(response.data);
        setRecommendation(response.data);

      } catch (error) {
        console.error('Error fetching activity detail:', error);

        if (error.response) {
          console.log("Error Response:", error.response.data);
        }
      }
    };

    fetchActivityDetail();
  }, [id]);

  if (!activity) {
    return <Typography>Loading...</Typography>;
  }

  return (
    <Box sx={{ p: 2, border: '1px dashed grey', maxWidth: 800 }}>
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h5" gutterBottom>
            Activity Detail
          </Typography>

          <Typography>Type: {activity.type}</Typography>
          <Typography>Duration: {activity.duration}</Typography>
          <Typography>
            Calories Burned: {activity.caloriesBurned}
          </Typography>

          {activity.createdAt && (
            <Typography>
              Date: {new Date(activity.createdAt).toLocaleString()}
            </Typography>
          )}
        </CardContent>
      </Card>

      {recommendation && (
        <Card>
          <CardContent>
            <Typography variant="h5" gutterBottom>
              AI Recommendations
            </Typography>

            <Typography variant="h6">
              Analysis
            </Typography>

            <Typography sx={{ mb: 2 }}>
              {recommendation?.recommendation ||
                "No recommendation available"}
            </Typography>

            <Divider sx={{ my: 2 }} />

            <Typography variant="h6">
              Improvements
            </Typography>

            {recommendation?.improvements?.length > 0 ? (
              recommendation.improvements.map((improvement, index) => (
                <Typography key={index}>
                  • {improvement}
                </Typography>
              ))
            ) : (
              <Typography>No improvements available</Typography>
            )}

            <Divider sx={{ my: 2 }} />

            <Typography variant="h6">
              Safety Guidelines
            </Typography>

            {recommendation?.safety?.length > 0 ? (
              recommendation.safety.map((safety, index) => (
                <Typography key={index}>
                  • {safety}
                </Typography>
              ))
            ) : (
              <Typography>No safety guidelines available</Typography>
            )}
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default ActivityDetail;