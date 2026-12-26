window.demoFixtures = {
  "shell": {
    "server": {
      "name": "Ярославль · Демо",
      "number": 68
    },
    "sections": [
      {
        "id": "administration",
        "path": "admin-overview.html",
        "title": "Администрация",
        "description": "Состав и показатели команды",
        "icon": "users",
        "group": "analytics",
        "allowed": false
      },
      {
        "id": "my-statistics",
        "path": "dashboard.html",
        "title": "Моя статистика",
        "description": "Личные показатели и норматив",
        "icon": "chart",
        "group": "personal",
        "allowed": true
      },
      {
        "id": "norm-check",
        "path": "norm-check.html",
        "title": "Проверка нормы",
        "description": "Дневные показатели администрации",
        "icon": "clipboard",
        "group": "management",
        "allowed": false
      },
      {
        "id": "candidates",
        "path": "candidate-center.html",
        "title": "Центр кандидатов",
        "description": "Заявки, обзвоны и назначения",
        "icon": "user",
        "group": "management",
        "allowed": false
      },
      {
        "id": "supervisors",
        "path": "supervisors.html",
        "title": "Следящие",
        "description": "Распределение по направлениям",
        "icon": "network",
        "group": "management",
        "allowed": false
      },
      {
        "id": "additional-tasks",
        "path": "admin-task-marketplace.html",
        "title": "Дополнительные задания",
        "description": "Задания, бонусы и история",
        "icon": "sparkles",
        "group": "personal",
        "allowed": true
      },
      {
        "id": "inactive-statistics",
        "path": "inactive-overview.html",
        "title": "Неактивы",
        "description": "Календарь и история отсутствий",
        "icon": "calendar",
        "group": "analytics",
        "allowed": false
      },
      {
        "id": "leadership-tasks",
        "path": "leadership-tasks-preview.html",
        "title": "Задачник руководства",
        "description": "План работы и отчёты",
        "icon": "checklist",
        "group": "management",
        "allowed": false
      },
      {
        "id": "logs",
        "path": "logs.html",
        "title": "Логи",
        "description": "Журнал действий",
        "icon": "history",
        "group": "settings",
        "allowed": false
      },
      {
        "id": "calls-statistics",
        "path": "calls-statistics.html",
        "title": "Статистика обзвонов",
        "description": "Результаты и площадки",
        "icon": "phone",
        "group": "analytics",
        "allowed": false
      },
      {
        "id": "recruitment-analytics",
        "path": "recruitment-analytics.html",
        "title": "Аналитика набора",
        "description": "Заявки и назначения",
        "icon": "chart",
        "group": "analytics",
        "allowed": false
      },
      {
        "id": "duties",
        "path": "duties.html",
        "title": "Дежурства",
        "description": "Покрытие и состав",
        "icon": "calendar",
        "group": "analytics",
        "allowed": false
      },
      {
        "id": "violations",
        "path": "violations.html",
        "title": "Нарушения",
        "description": "История и влияние на индекс",
        "icon": "shield",
        "group": "analytics",
        "allowed": false
      },
      {
        "id": "complaints",
        "path": "complaints.html",
        "title": "Жалобы",
        "description": "Причины и повторяемость",
        "icon": "messages",
        "group": "analytics",
        "allowed": false
      },
      {
        "id": "norm-settings",
        "path": "norm-settings.html",
        "title": "Настройка нормативов",
        "description": "Правила и исключения",
        "icon": "sliders",
        "group": "settings",
        "allowed": false
      },
      {
        "id": "webapp-settings",
        "path": "webapp-settings.html",
        "title": "Редактор WebApp",
        "description": "Видимость блоков",
        "icon": "layout",
        "group": "settings",
        "allowed": false
      }
    ],
    "viewer": {
      "telegram_id": 404,
      "nickname": "Alex_Morozov",
      "role_title": "Администратор",
      "username": "admin_preview",
      "is_master": false,
      "is_leader": false
    },
    "preferences": {
      "pinned_sections": null,
      "task_notifications": true,
      "norm_notifications": false,
      "reduce_motion": false
    },
    "preferences_available": true
  },
  "stats": {
    "/api/dashboard/404": {
      "nickname": "Alex_Morozov",
      "role": "Администратор",
      "group_header": "АДМИНИСТРАТОРЫ",
      "reprimands": 0,
      "warnings": 1,
      "reports_week": 280,
      "days_on_role": 25,
      "reports_left": 120,
      "days_left": 4,
      "days_without_norm": 0,
      "activity_coef": 100,
      "meeting_percent": "100%",
      "reports_daily": [
        20,
        60,
        50,
        70,
        40,
        40,
        0
      ],
      "promotion": {
        "progress": 67
      },
      "reduced_norm": {
        "available": false,
        "active": false
      },
      "performance_index": {
        "has_data": true,
        "value": 91.8,
        "zone": "green",
        "help_rating": 4.7,
        "components": [
          {
            "key": "norm",
            "score_percent": 89,
            "points": 35.6,
            "max_points": 40,
            "available": true
          },
          {
            "key": "rating",
            "score_percent": 94,
            "points": 23.5,
            "max_points": 25,
            "available": true
          },
          {
            "key": "meetings",
            "score_percent": 100,
            "points": 20,
            "max_points": 20,
            "available": true
          },
          {
            "key": "discipline",
            "score_percent": 100,
            "points": 10,
            "max_points": 10,
            "available": true
          },
          {
            "key": "violations",
            "score_percent": 54,
            "points": 2.7,
            "max_points": 5,
            "available": true
          }
        ]
      },
      "test_results": {
        "has_results": false
      },
      "complaint_repeat": {
        "has_data": false
      },
      "feature_access": {
        "admin_task_marketplace": true
      }
    }
  },
  "tasks": {
    "viewer": {
      "user_id": 404,
      "is_master": false,
      "is_leader": false
    },
    "wallet": {
      "report_balance": 1400,
      "index_bonus_total": 4,
      "weekly_limit": 1000,
      "weekly_used": 800,
      "weekly_remaining": 200,
      "weekly_reset_at": "2026-11-08T21:00:00+00:00"
    },
    "task_profile": {
      "title": "Новичок",
      "xp": 80,
      "next_level": {
        "title": "Активный"
      },
      "xp_to_next": 20
    },
    "templates": [
      {
        "title": "Провести мероприятия",
        "template_id": "test-0",
        "reward_reports": 150,
        "reward_xp": 20,
        "target_count": 1,
        "verification_mode": "evidence_review",
        "deadline_hours": 24,
        "description": "Проведите пять мероприятий и приложите скриншоты.",
        "instructions": "Приложите подтверждение каждого действия."
      },
      {
        "title": "Ночное дежурство",
        "template_id": "test-1",
        "reward_reports": 300,
        "reward_xp": 20,
        "target_count": 1,
        "verification_mode": "evidence_review",
        "deadline_hours": 24,
        "description": "Приложите скриншоты дежурства.",
        "instructions": "Приложите подтверждение каждого действия."
      }
    ],
    "all_templates": [],
    "assignments": [],
    "own_assignments": [],
    "evidence": [],
    "level_settings": [],
    "review_history": [],
    "progress_events": []
  }
};
