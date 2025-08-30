from routing.chat.get import chat_router
from routing.users.handler import  user_router
from routing.admin_setting.settings import admin_settings
from routing.bot.handler import bot_route
def router_includer(app):
    app.include_router(chat_router)
    app.include_router(user_router)
    app.include_router(admin_settings)
    app.include_router(bot_route)
    
