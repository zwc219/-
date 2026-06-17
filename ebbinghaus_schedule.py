import pandas as pd
from datetime import datetime, timedelta

class EbbinghausScheduler:
    def __init__(self):
        # 初始化一个空的DataFrame来存储所有的复习任务
        # 字段：'复习日期' (Review Date), '课时' (Lesson), '复习阶段' (Review Stage)
        self.schedule_df = pd.DataFrame(columns=['复习日期', '课时', '复习阶段'])
        # 艾宾浩斯复习周期（天数）
        self.intervals = [1, 2, 4, 7, 15, 30]

    def add_study_record(self, study_date_str, lesson_name):
        """
        添加初次学习记录，并自动计算未来的复习日期
        :param study_date_str: 初次学习日期，格式为 'YYYY-MM-DD'
        :param lesson_name: 课时名称，例如 '第五课'
        """
        # 将输入的字符串日期转换为datetime对象
        study_date = pd.to_datetime(study_date_str)

        # 临时存储新生成的复习任务
        new_tasks = []

        # 根据艾宾浩斯周期计算复习日期
        for i, days in enumerate(self.intervals):
            review_date = study_date + timedelta(days=days)
            # 记录复习任务：日期只取年月日（去掉时间部分），课时，复习阶段（如：第1天复习）
            new_tasks.append({
                '复习日期': review_date.strftime('%Y-%m-%d'),
                '课时': lesson_name,
                '复习阶段': f'第{days}天复习'
            })

        # 将新任务追加到主schedule_df中
        # pandas 2.0+ 推荐使用 pd.concat 而不是 append
        if not self.schedule_df.empty:
            new_df = pd.DataFrame(new_tasks)
            self.schedule_df = pd.concat([self.schedule_df, new_df], ignore_index=True)
        else:
            self.schedule_df = pd.DataFrame(new_tasks)

        print(f"已成功添加【{lesson_name}】的复习计划（初始学习日期：{study_date_str}）。")

    def get_daily_schedule(self):
        """
        生成按日期汇总的“复习日历/每日抽查任务清单”
        :return: 包含每日复习任务的DataFrame
        """
        if self.schedule_df.empty:
            print("目前没有任何复习任务。")
            return pd.DataFrame()

        # 按“复习日期”进行排序
        sorted_df = self.schedule_df.sort_values(by='复习日期')

        # 按“复习日期”分组，将同一天的多个课时任务合并到一个列表中，方便查看
        # 例如：2026-06-18 -> 第五课(第1天复习), 第四课(第2天复习)
        def format_tasks(x):
            tasks = [f"{row['课时']}({row['复习阶段']})" for _, row in x.iterrows()]
            return '； '.join(tasks)

        daily_summary = sorted_df.groupby('复习日期').apply(format_tasks, include_groups=False).reset_index() if pd.__version__ >= '2.2.0' else sorted_df.groupby('复习日期').apply(format_tasks).reset_index()

        # 在 pandas 较低版本可能不需要 include_groups=False
        # 为了兼容性，我们可以直接写一个不用 apply 的简单groupby聚合，但 apply 最直观。
        # 也可以换一种写法：
        # daily_summary = sorted_df.groupby('复习日期').apply(lambda x: '； '.join(x['课时'] + '(' + x['复习阶段'] + ')')).reset_index()

        daily_summary.columns = ['日期', '今日复习任务']
        return daily_summary

    def get_schedule_for_date(self, target_date_str):
        """
        查询特定某一天的复习任务
        :param target_date_str: 查询日期，格式 'YYYY-MM-DD'
        """
        tasks_today = self.schedule_df[self.schedule_df['复习日期'] == target_date_str]
        print(f"\n=== {target_date_str} 的抽查任务清单 ===")
        if tasks_today.empty:
            print("今天没有需要复习的课时！休息一下吧。")
        else:
            for _, row in tasks_today.iterrows():
                print(f"- {row['课时']} （{row['复习阶段']}）")
        print("==================================\n")

# ====== 使用示例 ======
if __name__ == "__main__":
    # 实例化排程器
    scheduler = EbbinghausScheduler()

    # 1. 模拟输入初次抽查记录
    scheduler.add_study_record('2026-06-17', '第五课')
    scheduler.add_study_record('2026-06-18', '第六课')
    scheduler.add_study_record('2026-06-10', '第一课')

    # 2. 查询某特定一天的任务（例如你想看 2026-06-18 这天该抽查啥）
    scheduler.get_schedule_for_date('2026-06-18')

    # 3. 输出完整的复习日历
    print("\n完整复习日历：")
    # 为了避免 groupby apply 时的 FutureWarning，重构一下 apply：
    def combine_tasks(df):
        return '； '.join(df['课时'] + '(' + df['复习阶段'] + ')')

    if not scheduler.schedule_df.empty:
        # 重构上面 get_daily_schedule 方法里的逻辑以保证兼容性，这里我们直接调用
        full_schedule = scheduler.get_daily_schedule()
        print(full_schedule.to_string(index=False))

    # 4. （可选）如果你想把结果导出到Excel分享或打印，可以取消下面这行的注释
    # full_schedule.to_excel("复习日历.xlsx", index=False)
    # print("\n已将复习日历导出为 '复习日历.xlsx'")
