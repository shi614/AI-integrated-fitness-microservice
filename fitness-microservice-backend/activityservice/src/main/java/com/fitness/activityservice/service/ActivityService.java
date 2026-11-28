package com.fitness.activityservice.service;

import com.fitness.activityservice.ActivityRepository;
import com.fitness.activityservice.dto.ActivityRequest;
import com.fitness.activityservice.dto.ActivityResponse;
import com.fitness.activityservice.model.Activity;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class ActivityService {
    private final ActivityRepository activityRepository;
    private final UserValidationService userValidationService;
    private final KafkaTemplate<String, Activity> kafkaTemplate;

    @Value("${kafka.topic.name}")
    private String topicName;

    public ActivityResponse trackActivity(ActivityRequest request) {
        if (!userValidationService.validateUser(request.getUserId())) {
            // The user id comes from the validated JWT, so this means the user isn't registered
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "User is not registered");
        }
        Activity activity = Activity.builder()
                .userId(request.getUserId())
                .type(request.getType())
                .duration(request.getDuration())
                .caloriesBurned(request.getCaloriesBurned())
                .startTime(request.getStartTime())
                .additionalMetrics(request.getAdditionalMetrics())
                .build();

        Activity savedActivity = activityRepository.save(activity);
        log.info("Saved activity {} for user {}", savedActivity.getId(), savedActivity.getUserId());

        // The activity is already saved; a Kafka failure only means no AI recommendation,
        // so it is logged rather than failing the request.
        try {
            kafkaTemplate.send(topicName, savedActivity.getUserId(), savedActivity)
                    .whenComplete((result, ex) -> {
                        if (ex != null) {
                            log.error("Failed to publish activity {} to Kafka", savedActivity.getId(), ex);
                        }
                    });
        } catch (Exception e) {
            log.error("Failed to publish activity {} to Kafka", savedActivity.getId(), e);
        }

        return mapToResponse(savedActivity);
    }

    private ActivityResponse mapToResponse(Activity activity) {
        ActivityResponse response = new ActivityResponse();
        response.setId(activity.getId());
        response.setUserId(activity.getUserId());
        response.setType(activity.getType());
        response.setDuration(activity.getDuration());
        response.setCaloriesBurned(activity.getCaloriesBurned());
        response.setStartTime(activity.getStartTime());
        response.setAdditionalMetrics(activity.getAdditionalMetrics());
        response.setCreatedAt(activity.getCreatedAt());
        response.setUpdatedAt(activity.getUpdatedAt());
        return response;
    }

    /** Returns the activity only if it belongs to the given user. */
    public Optional<ActivityResponse> getActivityById(String activityId, String userId) {
        return activityRepository.findById(activityId)
                .filter(activity -> userId != null && userId.equals(activity.getUserId()))
                .map(this::mapToResponse);
    }

    public List<ActivityResponse> getUserActivities(String userId) {
        List<ActivityResponse> activities = activityRepository.findByUserId(userId).stream()
                .map(this::mapToResponse)
                .toList();
        log.debug("Found {} activities for user {}", activities.size(), userId);
        return activities;
    }
}
