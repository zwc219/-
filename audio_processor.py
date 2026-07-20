import argparse
import os
import sys
from pydub import AudioSegment
import noisereduce as nr
import soundfile as sf
import numpy as np
import subprocess

def extract_vocals_audio(input_path, output_dir):
    """
    使用 demucs 提取音频中的人声。

    参数:
        input_path (str): 输入音频路径
        output_dir (str): 输出目录
    """
    print("正在提取人声 (可能需要一些时间下载模型并处理)...")
    try:
        # demucs 提供命令行工具，可以通过 subprocess 调用
        # -n htdemucs_ft 选择模型，--two-stems vocals 指定只分离人声和伴奏，-o 指定输出目录
        command = [
            sys.executable, "-m", "demucs.separate",
            "-n", "htdemucs",
            "--two-stems", "vocals",
            "-o", output_dir,
            input_path
        ]

        result = subprocess.run(command, capture_output=True, text=True)

        if result.returncode == 0:
            print(f"人声提取完成，结果已保存至: {output_dir}/htdemucs/")
        else:
            print(f"人声提取失败，错误代码 {result.returncode}:\n{result.stderr}")
    except Exception as e:
        print(f"人声提取过程中发生异常: {e}")

def reduce_noise_audio(input_path, output_path):
    """
    对音频进行降噪。

    参数:
        input_path (str): 输入音频路径
        output_path (str): 输出音频路径
    """
    print("正在进行降噪处理...")
    try:
        # 读取音频数据
        data, rate = sf.read(input_path)

        # 使用 noisereduce 降噪
        # 如果是立体声，数据形状为 (时间, 声道)，需要转置以符合 noisereduce 的要求
        if len(data.shape) == 2:
            reduced_noise = nr.reduce_noise(y=data.T, sr=rate)
            reduced_noise = reduced_noise.T
        else:
            reduced_noise = nr.reduce_noise(y=data, sr=rate)

        # 写入文件
        sf.write(output_path, reduced_noise, rate)
        print(f"音频降噪完成，已保存至: {output_path}")
    except Exception as e:
        print(f"音频降噪失败: {e}")

def amplify_audio(input_path, output_path, gain_db):
    """
    放大音频音量。

    参数:
        input_path (str): 输入音频路径
        output_path (str): 输出音频路径
        gain_db (float): 需要增加的音量大小，单位为 dB
    """
    print(f"正在放大音频，增益: {gain_db} dB...")
    try:
        audio = AudioSegment.from_file(input_path)
        # pydub 中直接给 AudioSegment 对象加上数值即可增加音量
        amplified_audio = audio + gain_db
        amplified_audio.export(output_path, format=output_path.split('.')[-1] if '.' in output_path else 'wav')
        print(f"音频放大完成，已保存至: {output_path}")
    except Exception as e:
        print(f"音频放大失败: {e}")

def main():
    """
    主函数，处理命令行参数并调用相应的音频处理功能。
    """
    parser = argparse.ArgumentParser(description="音频处理工具，支持降噪、放大人声和提取人声")

    # 输入文件路径
    parser.add_argument("input_file", type=str, help="输入音频文件的路径")

    # 输出文件路径（可选）
    parser.add_argument("-o", "--output_file", type=str, help="输出音频文件的路径（默认为原文件名加上处理后缀）")

    # 动作标志
    parser.add_argument("--amplify", type=float, help="放大音频音量，输入值为增加的 dB 数（例如 5.0 表示增加 5dB）")
    parser.add_argument("--reduce_noise", action="store_true", help="启用降噪功能")
    parser.add_argument("--extract_vocals", action="store_true", help="提取人声（将音频分离为人声和伴奏）")

    args = parser.parse_args()

    if not os.path.exists(args.input_file):
        print(f"错误: 找不到文件 {args.input_file}")
        sys.exit(1)

    print(f"开始处理: {args.input_file}")

    # 确定输出文件名（如果未指定）
    base_name, ext = os.path.splitext(args.input_file)
    if not ext:
        ext = ".wav"

    output_file = args.output_file

    # 按需调用处理函数
    # 放大音频
    if args.amplify is not None:
        current_output = output_file if output_file and not args.reduce_noise and not args.extract_vocals else f"{base_name}_amplified{ext}"
        amplify_audio(args.input_file, current_output, args.amplify)
        args.input_file = current_output
        base_name, _ = os.path.splitext(args.input_file)

    # 降噪处理
    if args.reduce_noise:
        current_output = output_file if output_file and not args.extract_vocals else f"{base_name}_denoised{ext}"
        reduce_noise_audio(args.input_file, current_output)
        args.input_file = current_output
        base_name, _ = os.path.splitext(args.input_file)

    # 提取人声
    if args.extract_vocals:
        output_dir = output_file if output_file else "separated_output"
        if not os.path.isdir(output_dir):
            if output_file and ext:
                # 如果用户指定了一个带扩展名的文件而不是目录，我们使用它的目录
                output_dir = os.path.dirname(output_file) or "."
            else:
                os.makedirs(output_dir, exist_ok=True)
        extract_vocals_audio(args.input_file, output_dir)

if __name__ == "__main__":
    main()
