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
        "allowed": true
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
        "allowed": true
      },
      {
        "id": "candidates",
        "path": "candidate-center.html",
        "title": "Центр кандидатов",
        "description": "Заявки, обзвоны и назначения",
        "icon": "user",
        "group": "management",
        "allowed": true
      },
      {
        "id": "supervisors",
        "path": "supervisors.html",
        "title": "Следящие",
        "description": "Распределение по направлениям",
        "icon": "network",
        "group": "management",
        "allowed": true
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
        "allowed": true
      },
      {
        "id": "leadership-tasks",
        "path": "leadership-tasks-preview.html",
        "title": "Задачник руководства",
        "description": "План работы и отчёты",
        "icon": "checklist",
        "group": "management",
        "allowed": true
      },
      {
        "id": "logs",
        "path": "logs.html",
        "title": "Логи",
        "description": "Журнал действий",
        "icon": "history",
        "group": "settings",
        "allowed": true
      },
      {
        "id": "calls-statistics",
        "path": "calls-statistics.html",
        "title": "Статистика обзвонов",
        "description": "Результаты и площадки",
        "icon": "phone",
        "group": "analytics",
        "allowed": true
      },
      {
        "id": "recruitment-analytics",
        "path": "recruitment-analytics.html",
        "title": "Аналитика набора",
        "description": "Заявки и назначения",
        "icon": "chart",
        "group": "analytics",
        "allowed": true
      },
      {
        "id": "duties",
        "path": "duties.html",
        "title": "Дежурства",
        "description": "Покрытие и состав",
        "icon": "calendar",
        "group": "analytics",
        "allowed": true
      },
      {
        "id": "violations",
        "path": "violations.html",
        "title": "Нарушения",
        "description": "История и влияние на индекс",
        "icon": "shield",
        "group": "analytics",
        "allowed": true
      },
      {
        "id": "complaints",
        "path": "complaints.html",
        "title": "Жалобы",
        "description": "Причины и повторяемость",
        "icon": "messages",
        "group": "analytics",
        "allowed": true
      },
      {
        "id": "norm-settings",
        "path": "norm-settings.html",
        "title": "Настройка нормативов",
        "description": "Правила и исключения",
        "icon": "sliders",
        "group": "settings",
        "allowed": true
      },
      {
        "id": "webapp-settings",
        "path": "webapp-settings.html",
        "title": "Редактор WebApp",
        "description": "Видимость блоков",
        "icon": "layout",
        "group": "settings",
        "allowed": true
      }
    ],
    "viewer": {
      "telegram_id": 101,
      "nickname": "Demo_Admin",
      "role_title": "Главный администратор",
      "username": "demo_profile",
      "is_master": true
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
    "/api/admin/overview": {
      "total": 3,
      "admins": [
        {
          "telegram_id": 101,
          "nickname": "Demo_Admin",
          "role": "Следящий",
          "group_header": "МОДЕРАТОРЫ",
          "zone": "green",
          "stability_index": 91.8,
          "reduced_norm": true,
          "norm_percent": 100,
          "help_rating": 4.7,
          "attendance_percent": 100,
          "reprimands": 0,
          "warnings": 1,
          "promotion_percent": 67,
          "complaint_percent": 0,
          "violation_active": 0,
          "violation_index_impact": 0,
          "risk_factors": []
        },
        {
          "telegram_id": 202,
          "nickname": "Demo_Review",
          "role": "Старший следящий",
          "group_header": "СТАРШИЕ МОДЕРАТОРЫ",
          "zone": "yellow",
          "stability_index": 72.5,
          "reduced_norm": false,
          "norm_percent": 80,
          "help_rating": 3.8,
          "attendance_percent": 100,
          "reprimands": 0,
          "warnings": 1,
          "promotion_percent": 67,
          "complaint_percent": 0,
          "violation_active": 0,
          "violation_index_impact": 0,
          "risk_factors": []
        },
        {
          "telegram_id": 303,
          "nickname": "Demo_Attention",
          "role": "Следящий",
          "group_header": "МОДЕРАТОРЫ",
          "zone": "red",
          "stability_index": 48,
          "reduced_norm": false,
          "norm_percent": 50,
          "help_rating": 3.1,
          "attendance_percent": 100,
          "reprimands": 0,
          "warnings": 1,
          "promotion_percent": 67,
          "complaint_percent": 0,
          "violation_active": 0,
          "violation_index_impact": 0,
          "risk_factors": []
        }
      ],
      "average_stability": 70.8,
      "red_count": 1,
      "yellow_count": 1,
      "green_count": 1,
      "reduced_norm_count": 1,
      "attention": [
        {
          "telegram_id": 303,
          "nickname": "Demo_Attention",
          "role": "Следящий",
          "group_header": "МОДЕРАТОРЫ",
          "zone": "red",
          "stability_index": 48,
          "reduced_norm": false,
          "norm_percent": 50,
          "help_rating": 3.1,
          "attendance_percent": 100,
          "reprimands": 0,
          "warnings": 1,
          "promotion_percent": 67,
          "complaint_percent": 0,
          "violation_active": 0,
          "violation_index_impact": 0,
          "risk_factors": [],
          "factors": [
            "Норматив ниже 60%"
          ]
        }
      ],
      "weekly_norm_series": [
        {
          "label": "Пн",
          "value": 82
        },
        {
          "label": "Вт",
          "value": 91
        },
        {
          "label": "Ср",
          "value": 78
        },
        {
          "label": "Чт",
          "value": 100
        },
        {
          "label": "Пт",
          "value": 88
        },
        {
          "label": "Сб",
          "value": 95
        },
        {
          "label": "Вс",
          "value": 100
        }
      ],
      "team_metrics": {
        "norm_percent": 76.7,
        "help_rating": 3.9,
        "attendance_percent": 100,
        "discipline_percent": 90,
        "quality_score": 90
      },
      "updated_at": "26.12.2026 18:00",
      "feature_access": {
        "admin_task_marketplace": true
      }
    },
    "/api/inactive/overview": {
      "admins": [
        {
          "telegram_id": 101,
          "nickname": "Demo_Admin",
          "role": "Следящий",
          "group_header": "МОДЕРАТОРЫ",
          "zone": "green",
          "stability_index": 91.8,
          "reduced_norm": true,
          "norm_percent": 100,
          "help_rating": 4.7,
          "attendance_percent": 100,
          "reprimands": 0,
          "warnings": 1,
          "promotion_percent": 67,
          "complaint_percent": 0,
          "violation_active": 0,
          "violation_index_impact": 0,
          "risk_factors": [],
          "inactive_count": 1,
          "free_count": 2,
          "absence_days": 3,
          "last_period": "25.10–26.10",
          "is_absent_now": true,
          "current_type": "Освобождение",
          "current_start": "2026-12-26",
          "current_end": "2026-12-27",
          "current_until": "27.12.2026",
          "history": [
            {
              "type": "Освобождение",
              "period": "25.10–26.10",
              "duration": 2
            },
            {
              "type": "Неактив",
              "period": "20.10",
              "duration": 1
            }
          ]
        },
        {
          "telegram_id": 202,
          "nickname": "Demo_Review",
          "role": "Старший следящий",
          "group_header": "СТАРШИЕ МОДЕРАТОРЫ",
          "zone": "yellow",
          "stability_index": 72.5,
          "reduced_norm": false,
          "norm_percent": 80,
          "help_rating": 3.8,
          "attendance_percent": 100,
          "reprimands": 0,
          "warnings": 1,
          "promotion_percent": 67,
          "complaint_percent": 0,
          "violation_active": 0,
          "violation_index_impact": 0,
          "risk_factors": [],
          "inactive_count": 2,
          "free_count": 2,
          "absence_days": 4,
          "last_period": "25.10–26.10",
          "is_absent_now": false,
          "current_type": "Освобождение",
          "current_start": "2026-12-26",
          "current_end": "2026-12-27",
          "current_until": "27.12.2026",
          "history": [
            {
              "type": "Освобождение",
              "period": "25.10–26.10",
              "duration": 2
            },
            {
              "type": "Неактив",
              "period": "20.10",
              "duration": 1
            }
          ]
        },
        {
          "telegram_id": 303,
          "nickname": "Demo_Attention",
          "role": "Следящий",
          "group_header": "МОДЕРАТОРЫ",
          "zone": "red",
          "stability_index": 48,
          "reduced_norm": false,
          "norm_percent": 50,
          "help_rating": 3.1,
          "attendance_percent": 100,
          "reprimands": 0,
          "warnings": 1,
          "promotion_percent": 67,
          "complaint_percent": 0,
          "violation_active": 0,
          "violation_index_impact": 0,
          "risk_factors": [],
          "inactive_count": 3,
          "free_count": 2,
          "absence_days": 5,
          "last_period": "25.10–26.10",
          "is_absent_now": false,
          "current_type": "Освобождение",
          "current_start": "2026-12-26",
          "current_end": "2026-12-27",
          "current_until": "27.12.2026",
          "history": [
            {
              "type": "Освобождение",
              "period": "25.10–26.10",
              "duration": 2
            },
            {
              "type": "Неактив",
              "period": "20.10",
              "duration": 1
            }
          ]
        }
      ],
      "today": "2026-12-26",
      "total_admins": 3,
      "current_absent_count": 1,
      "current_inactive_count": 0,
      "current_free_count": 1,
      "ending_today_count": 0,
      "applications_this_week": 3,
      "average_duration": 1.7,
      "red_count": 1,
      "yellow_count": 1,
      "attention": [
        {
          "nickname": "Demo_Attention",
          "zone": "red",
          "message": "Превышен недельный лимит",
          "label": "Нужен контроль"
        }
      ],
      "schedule": [
        {
          "telegram_id": 101,
          "nickname": "Demo_Admin",
          "role": "Следящий",
          "group_header": "МОДЕРАТОРЫ",
          "zone": "green",
          "stability_index": 91.8,
          "reduced_norm": true,
          "norm_percent": 100,
          "help_rating": 4.7,
          "attendance_percent": 100,
          "reprimands": 0,
          "warnings": 1,
          "promotion_percent": 67,
          "complaint_percent": 0,
          "violation_active": 0,
          "violation_index_impact": 0,
          "risk_factors": [],
          "inactive_count": 1,
          "free_count": 2,
          "absence_days": 3,
          "last_period": "25.10–26.10",
          "is_absent_now": true,
          "current_type": "Освобождение",
          "current_start": "2026-12-26",
          "current_end": "2026-12-27",
          "current_until": "27.12.2026",
          "history": [
            {
              "type": "Освобождение",
              "period": "25.10–26.10",
              "duration": 2
            },
            {
              "type": "Неактив",
              "period": "20.10",
              "duration": 1
            }
          ]
        }
      ],
      "weekly_series": [
        {
          "label": "01.10",
          "inactive": 1,
          "free": 2
        },
        {
          "label": "02.10",
          "inactive": 2,
          "free": 2
        },
        {
          "label": "03.10",
          "inactive": 3,
          "free": 2
        },
        {
          "label": "04.10",
          "inactive": 1,
          "free": 2
        },
        {
          "label": "05.10",
          "inactive": 2,
          "free": 2
        },
        {
          "label": "06.10",
          "inactive": 3,
          "free": 2
        },
        {
          "label": "07.10",
          "inactive": 1,
          "free": 2
        },
        {
          "label": "08.10",
          "inactive": 2,
          "free": 2
        }
      ],
      "updated_at": "26.12.2026 18:00"
    },
    "/api/norms": {
      "admins": [
        {
          "telegram_id": 101,
          "nickname": "Demo_Admin",
          "locked": false,
          "check": null,
          "norm": {
            "title": "Следящий",
            "source": "ТЕСТОВЫЕ ДАННЫЕ",
            "reports": 30,
            "minutes": 60,
            "events": 1,
            "reactions": 10,
            "partial_reports_deficit": 15,
            "partial_minutes_deficit": 15,
            "dynamic_discount": {
              "applied": true,
              "stability_index": 91.8,
              "days_on_role": 25,
              "weekly_complaints": 0,
              "weekly_similar_complaints": 0
            },
            "base_norm": {
              "reports": 60,
              "minutes": 120,
              "events": 2,
              "reactions": 20
            }
          }
        },
        {
          "telegram_id": 202,
          "nickname": "Demo_Review",
          "locked": false,
          "check": null,
          "norm": {
            "title": "Старший следящий",
            "source": "ТЕСТОВЫЕ ДАННЫЕ",
            "reports": 60,
            "minutes": 120,
            "events": 2,
            "reactions": 20,
            "partial_reports_deficit": 30,
            "partial_minutes_deficit": 30,
            "dynamic_discount": {
              "applied": false,
              "stability_index": 72.5,
              "days_on_role": 25,
              "weekly_complaints": 0,
              "weekly_similar_complaints": 0
            },
            "base_norm": {
              "reports": 60,
              "minutes": 120,
              "events": 2,
              "reactions": 20
            }
          }
        },
        {
          "telegram_id": 303,
          "nickname": "Demo_Attention",
          "locked": false,
          "check": null,
          "norm": {
            "title": "Следящий",
            "source": "ТЕСТОВЫЕ ДАННЫЕ",
            "reports": 60,
            "minutes": 120,
            "events": 2,
            "reactions": 20,
            "partial_reports_deficit": 30,
            "partial_minutes_deficit": 30,
            "dynamic_discount": {
              "applied": false,
              "stability_index": 48,
              "days_on_role": 25,
              "weekly_complaints": 0,
              "weekly_similar_complaints": 0
            },
            "base_norm": {
              "reports": 60,
              "minutes": 120,
              "events": 2,
              "reactions": 20
            }
          }
        }
      ],
      "summary": {
        "total": 3,
        "checked": 0,
        "locked": 0
      },
      "over_norm": {
        "threshold_reports": 250,
        "bonus_reports": 200
      },
      "event_bonus": {
        "starts_after": 2,
        "reports_per_event": 50
      }
    },
    "/api/dashboard/101": {
      "nickname": "Demo_Admin",
      "role": "Следящий",
      "group_header": "МОДЕРАТОРЫ",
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
        "available": true,
        "active": true,
        "category_title": "Модератор",
        "effective_norm": {
          "reports": 30,
          "minutes": 60,
          "events": 1,
          "reactions": 10
        }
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
    },
    "/api/admin/dashboard/202": {
      "nickname": "Demo_Review",
      "role": "Старший следящий",
      "group_header": "СТАРШИЕ МОДЕРАТОРЫ",
      "reprimands": 0,
      "warnings": 1,
      "reports_week": 222,
      "days_on_role": 25,
      "reports_left": 120,
      "days_left": 4,
      "days_without_norm": 0,
      "activity_coef": 80,
      "meeting_percent": "100%",
      "reports_daily": [
        31,
        55,
        33,
        49,
        26,
        12,
        16
      ],
      "promotion": {
        "progress": 67
      },
      "reduced_norm": {
        "available": true,
        "active": false,
        "category_title": "Модератор",
        "effective_norm": {
          "reports": 30,
          "minutes": 60,
          "events": 1,
          "reactions": 10
        }
      },
      "performance_index": {
        "has_data": true,
        "value": 72.5,
        "zone": "yellow",
        "help_rating": 3.8,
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
    },
    "/api/calls/statistics": {
      "periods": {
        "month": {
          "date_from": "01.12.2026",
          "date_to": "26.12.2026",
          "updated_at": "26.12.2026 18:00",
          "total": 20,
          "confirmed": 17,
          "passed": 12,
          "platforms": [
            {
              "platform": "vk",
              "total": 11
            },
            {
              "platform": "discord",
              "total": 9
            }
          ]
        }
      }
    },
    "/api/complaints/statistics": {
      "date_from": "01.12.2026",
      "date_to": "26.12.2026",
      "updated_at": "26.12.2026 18:00",
      "admins": [],
      "levels": [],
      "total_complaints": 0,
      "similar_complaints": 0,
      "similar_percent": 0,
      "unique_admins_count": 0,
      "red_zone_count": 0,
      "yellow_zone_count": 0
    },
    "/api/duties/statistics": {
      "date_from": "01.12.2026",
      "date_to": "26.12.2026",
      "updated_at": "26.12.2026 18:00",
      "summary": {
        "planned_coverage_percent": 96,
        "actual_coverage_percent": 88,
        "uncovered_minutes": 86
      },
      "current_on_server": [],
      "current_duty": [],
      "daily": [],
      "staff": []
    },
    "/api/candidates": {
      "date_from": "01.12.2026",
      "date_to": "26.12.2026",
      "updated_at": "26.12.2026 18:00",
      "summary": {},
      "removed": [],
      "candidates": [],
      "removal_reasons": []
    },
    "/api/logs/interactions": {
      "date_from": "01.12.2026",
      "date_to": "26.12.2026",
      "updated_at": "26.12.2026 18:00",
      "entries": [
        {
          "action": "Проверка нормы",
          "actor_nick": "Demo_Admin",
          "actor_id": 101,
          "timestamp": "26.12.2026 18:00",
          "category": "norms",
          "status": "success"
        }
      ]
    },
    "/api/supervisors": {
      "date_from": "01.12.2026",
      "date_to": "26.12.2026",
      "updated_at": "26.12.2026 18:00",
      "summary": {},
      "positions": [],
      "directions": [],
      "applications": [],
      "active_assignments": []
    },
    "/api/violations/statistics": {
      "date_from": "01.12.2026",
      "date_to": "26.12.2026",
      "updated_at": "26.12.2026 18:00",
      "admins": [],
      "recent": [],
      "levels": [],
      "severity": {}
    },
    "/api/webapp/settings": {
      "pages": [
        {
          "label": "Моя статистика",
          "key": "dashboard",
          "blocks": [
            {
              "label": "Репорты за неделю",
              "key": "weekly_reports",
              "enabled": true
            }
          ]
        }
      ]
    },
    "/api/recruitment/analytics": {
      "date_from": "01.12.2026",
      "date_to": "26.12.2026",
      "updated_at": "26.12.2026 18:00",
      "period": {
        "date_from": "2026-12-01",
        "date_to": "2026-12-26"
      },
      "application_period": {
        "applications_count": 81,
        "approved_count": 60,
        "rejected_count": 21,
        "approval_rate": 74.1,
        "selected_from": "2026-12-01",
        "selected_to": "2026-12-26",
        "first_application_date": "2026-12-11",
        "last_application_date": "2026-12-19"
      },
      "kpis": {
        "applied": 81,
        "approved": 60,
        "rejected": 21,
        "approval_rate": 74.1,
        "administrators": 41,
        "administrator_rate": 50.6
      },
      "review_batches": [
        {
          "date": "2026-12-13",
          "count": 7
        },
        {
          "date": "2026-12-14",
          "count": 15
        },
        {
          "date": "2026-12-15",
          "count": 12
        },
        {
          "date": "2026-12-16",
          "count": 9
        },
        {
          "date": "2026-12-17",
          "count": 13
        },
        {
          "date": "2026-12-18",
          "count": 18
        },
        {
          "date": "2026-12-19",
          "count": 7
        }
      ],
      "candidates": []
    },
    "/api/admin/dashboard/101": {
      "nickname": "Demo_Admin",
      "role": "Следящий",
      "group_header": "МОДЕРАТОРЫ",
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
        "available": true,
        "active": true,
        "category_title": "Модератор",
        "effective_norm": {
          "reports": 30,
          "minutes": 60,
          "events": 1,
          "reactions": 10
        }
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
    },
    "/api/admin/dashboard/303": {
      "nickname": "Demo_Attention",
      "role": "Следящий",
      "group_header": "МОДЕРАТОРЫ",
      "reprimands": 0,
      "warnings": 1,
      "reports_week": 98,
      "days_on_role": 25,
      "reports_left": 120,
      "days_left": 4,
      "days_without_norm": 0,
      "activity_coef": 50,
      "meeting_percent": "100%",
      "reports_daily": [
        15,
        26,
        0,
        38,
        10,
        9,
        0
      ],
      "promotion": {
        "progress": 67
      },
      "reduced_norm": {
        "available": true,
        "active": false,
        "category_title": "Модератор",
        "effective_norm": {
          "reports": 30,
          "minutes": 60,
          "events": 1,
          "reactions": 10
        }
      },
      "performance_index": {
        "has_data": true,
        "value": 48,
        "zone": "red",
        "help_rating": 3.1,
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
      "user_id": 101,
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
