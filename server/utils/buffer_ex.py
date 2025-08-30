def split_by_zeros(arr, mark_length=6):
    result = []
    temp = []
    zero_buffer = []

    for item in arr:
        if item == 0:
            zero_buffer.append(0)
            if len(zero_buffer) == mark_length:
                result.append(temp)
                temp = []
                zero_buffer = []
        else:
            if 0 < len(zero_buffer) < mark_length:
                temp.extend(zero_buffer)
                zero_buffer = []
            temp.append(item)

    if temp:
        result.append(temp)

    return result